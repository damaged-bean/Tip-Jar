import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("TipJarModule", (m) => {
  const c = m.contract("TipJar");
  return { c };
});