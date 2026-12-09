import { Provedores } from "./aplicacao/Provedores";
import { Roteador } from "./aplicacao/Roteador";

export function App() {
  return (
    <Provedores>
      <Roteador />
    </Provedores>
  );
}

export default App;
