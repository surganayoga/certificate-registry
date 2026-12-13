const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer :", deployer.address);

  const registry = await (await hre.ethers.getContractFactory("CertificateRegistry")).deploy();
  await registry.waitForDeployment();
  const address = await registry.getAddress();
  console.log("Contract address:", address);
  console.log("Admin           :", await registry.admin());

  const artifact = await hre.artifacts.readArtifact("CertificateRegistry");
  fs.writeFileSync(
    path.join(__dirname, "..", "deployment.json"),
    JSON.stringify({ network: hre.network.name, address, abi: artifact.abi }, null, 2)
  );
  console.log("Alamat + ABI disimpan ke deployment.json");
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
