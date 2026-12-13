// Integrasi sederhana via ethers: alamat + ABI dari deployment.json
// Jalankan: npm run interact (setelah npm run deploy, dengan node lokal aktif)
const { ethers } = require("hardhat");
const dep = require("../deployment.json");

const STATUS = ["Draft", "Active", "Revoked"];

async function tryTx(label, fn) {
  try {
    const tx = await fn();
    const rc = await tx.wait();
    console.log(`[OK]     ${label} | tx=${tx.hash} | block=${rc.blockNumber}`);
  } catch (e) {
    console.log(`[REVERT] ${label} | alasan=${e.reason || e.shortMessage || e.message}`);
  }
}

async function main() {
  const [admin, other] = await ethers.getSigners();
  const registry = new ethers.Contract(dep.address, dep.abi, admin);
  const id = (Date.now() % 1000000) + 1; // id unik tiap demo

  console.log("Contract:", dep.address, "| admin:", await registry.admin());
  console.log("--- Transaksi sukses ---");
  await tryTx("1. createCertificate", () => registry.createCertificate(id, "CERT-SMK-2026-001-ABC123XYZ"));
  let [valid, hash, st] = await registry.verifyCertificate(id);
  console.log(`   verify -> valid=${valid}, hash=${hash}, status=${STATUS[st]}`);
  await tryTx("2. activateCertificate", () => registry.activateCertificate(id));
  [valid, , st] = await registry.verifyCertificate(id);
  console.log(`   verify -> valid=${valid}, status=${STATUS[st]}`);
  await tryTx("3. revokeCertificate", () => registry.revokeCertificate(id));
  [valid, , st] = await registry.verifyCertificate(id);
  console.log(`   verify -> valid=${valid}, status=${STATUS[st]}`);

  console.log("--- Skenario gagal ---");
  await tryTx("4. create oleh non-admin", () => registry.connect(other).createCertificate(id + 1, "x"));
  await tryTx("5. create duplikat", () => registry.createCertificate(id, "x"));
  await tryTx("6. create id = 0", () => registry.createCertificate(0, "x"));
  await tryTx("7. activate pada sertifikat Revoked", () => registry.activateCertificate(id));
  await tryTx("8. revoke dua kali", () => registry.revokeCertificate(id));

  const events = await registry.queryFilter(registry.filters.CertificateStatusChanged(id));
  console.log("Event CertificateStatusChanged:", events.map((e) => STATUS[Number(e.args.status)]));
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
