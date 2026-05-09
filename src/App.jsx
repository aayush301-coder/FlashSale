import { SaleProvider } from "./context/SaleContext";
import Home from "./pages/Home";

export default function App() {
  return (
    <SaleProvider>
      <Home />
    </SaleProvider>
  );
}