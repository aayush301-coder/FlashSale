import { Server } from "socket.io";

let io = null;

// Track distinct sockets currently "watching" each sale room so the buyer counter
// reflects real connected clients, layered on top of a simulated baseline.
const roomPresence = new Map(); // saleId -> Set(socket.id)

export function initSocket(httpServer, corsOrigins) {
  io = new Server(httpServer, {
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("join:sale", (saleId) => {
      if (!saleId) return;
      socket.join(`sale:${saleId}`);
      if (!roomPresence.has(saleId)) roomPresence.set(saleId, new Set());
      roomPresence.get(saleId).add(socket.id);
      io.to(`sale:${saleId}`).emit("presence:update", {
        saleId,
        liveViewers: roomPresence.get(saleId).size,
      });
    });

    socket.on("leave:sale", (saleId) => {
      leaveSaleRoom(socket, saleId);
    });

    socket.on("disconnect", () => {
      for (const [saleId, set] of roomPresence.entries()) {
        if (set.has(socket.id)) leaveSaleRoom(socket, saleId);
      }
    });
  });

  return io;
}

function leaveSaleRoom(socket, saleId) {
  socket.leave(`sale:${saleId}`);
  const set = roomPresence.get(saleId);
  if (set) {
    set.delete(socket.id);
    io.to(`sale:${saleId}`).emit("presence:update", {
      saleId,
      liveViewers: set.size,
    });
  }
}

export function getIO() {
  if (!io) throw new Error("Socket.IO not initialized yet");
  return io;
}

/** Broadcasts a fresh stock snapshot to everyone watching a sale. */
export function emitStockUpdate(saleId, payload) {
  if (!io) return;
  io.to(`sale:${saleId}`).emit("stock:update", { saleId, ...payload });
}

/** Broadcasts a live-activity feed item ("X just bought this"). */
export function emitActivity(saleId, activity) {
  if (!io) return;
  io.to(`sale:${saleId}`).emit("activity:new", { saleId, ...activity });
}

/** Broadcasts a simulated/real "current buyers" figure. */
export function emitBuyersUpdate(saleId, currentBuyers) {
  if (!io) return;
  io.to(`sale:${saleId}`).emit("buyers:update", { saleId, currentBuyers });
}

/** Broadcasts sale lifecycle transitions (scheduled -> active -> ended). */
export function emitSaleStatus(saleId, status) {
  if (!io) return;
  io.to(`sale:${saleId}`).emit("sale:status", { saleId, status });
  io.emit("sale:status:global", { saleId, status }); // so Home page can refetch active sale list
}

export default { initSocket, getIO, emitStockUpdate, emitActivity, emitBuyersUpdate, emitSaleStatus };
