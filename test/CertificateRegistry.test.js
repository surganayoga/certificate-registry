const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

const Status = { Draft: 0, Active: 1, Revoked: 2 };
const HASH = "CERT-SMK-2026-001-ABC123XYZ";

describe("CertificateRegistry", function () {
  async function deployFixture() {
    const [admin, other] = await ethers.getSigners();
    const registry = await (await ethers.getContractFactory("CertificateRegistry")).deploy();
    await registry.waitForDeployment();
    return { registry, admin, other };
  }

  async function createdFixture() {
    const ctx = await deployFixture();
    await ctx.registry.createCertificate(1001, HASH);
    return ctx;
  }

  // Skenario 1
  it("T1 Deploy: admin terinisialisasi", async () => {
    const { registry, admin } = await loadFixture(deployFixture);
    expect(await registry.admin()).to.equal(admin.address);
  });

  // Skenario 2
  it("T2 Create valid: state tersimpan dan event terbit", async () => {
    const { registry, admin } = await loadFixture(deployFixture);
    await expect(registry.createCertificate(1001, HASH))
      .to.emit(registry, "CertificateCreated")
      .withArgs(1001, admin.address, HASH);
  });

  // Skenario 3
  it("T3 Read: nilai sesuai transaksi sebelumnya", async () => {
    const { registry, admin } = await loadFixture(createdFixture);
    const c = await registry.certificates(1001);
    expect(c.id).to.equal(1001);
    expect(c.owner).to.equal(admin.address);
    expect(c.dataHash).to.equal(HASH);
    expect(c.status).to.equal(Status.Draft);

    const [valid, hash, status] = await registry.verifyCertificate(1001);
    expect(valid).to.equal(false); // masih Draft
    expect(hash).to.equal(HASH);
    expect(status).to.equal(Status.Draft);
  });

  // Skenario 4
  it("T4 Unauthorized: bukan admin ditolak", async () => {
    const { registry, other } = await loadFixture(createdFixture);
    const msg = "Access denied: Admin only";
    await expect(registry.connect(other).createCertificate(2001, "x")).to.be.revertedWith(msg);
    await expect(registry.connect(other).activateCertificate(1001)).to.be.revertedWith(msg);
    await expect(registry.connect(other).revokeCertificate(1001)).to.be.revertedWith(msg);
  });

  // Skenario 5
  it("T5 Input invalid/duplikat ditolak", async () => {
    const { registry } = await loadFixture(createdFixture);
    await expect(registry.createCertificate(1001, "x")).to.be.revertedWith("Certificate already exists");
    await expect(registry.createCertificate(0, "x")).to.be.revertedWith("Invalid certificate ID");
    await expect(registry.createCertificate(2001, "")).to.be.revertedWith("Hash cannot be empty");
    await expect(registry.createCertificate(2001, "a".repeat(129))).to.be.revertedWith("Hash too long");
    await expect(registry.activateCertificate(9999)).to.be.revertedWith("Certificate not found");
    await expect(registry.verifyCertificate(9999)).to.be.revertedWith("Certificate not found");
  });

  it("T5b Hash 128 karakter (batas) diterima", async () => {
    const { registry } = await loadFixture(deployFixture);
    await expect(registry.createCertificate(1, "a".repeat(128))).to.emit(registry, "CertificateCreated");
  });

  // Skenario 6
  it("T6 Transisi valid: Draft -> Active -> Revoked + event", async () => {
    const { registry } = await loadFixture(createdFixture);

    await expect(registry.activateCertificate(1001))
      .to.emit(registry, "CertificateStatusChanged").withArgs(1001, Status.Active);
    let [valid, , status] = await registry.verifyCertificate(1001);
    expect(valid).to.equal(true);
    expect(status).to.equal(Status.Active);

    await expect(registry.revokeCertificate(1001))
      .to.emit(registry, "CertificateStatusChanged").withArgs(1001, Status.Revoked);
    [valid, , status] = await registry.verifyCertificate(1001);
    expect(valid).to.equal(false);
    expect(status).to.equal(Status.Revoked);
  });

  it("T7 Invalid state transition ditolak", async () => {
    const { registry } = await loadFixture(createdFixture);
    // Draft tidak bisa langsung di-revoke
    await expect(registry.revokeCertificate(1001)).to.be.revertedWith("Certificate is not active");
    await registry.activateCertificate(1001);
    // Active tidak bisa diaktivasi lagi
    await expect(registry.activateCertificate(1001)).to.be.revertedWith("Invalid status transition");
    await registry.revokeCertificate(1001);
    // Revoked bersifat final
    await expect(registry.revokeCertificate(1001)).to.be.revertedWith("Certificate is not active");
    await expect(registry.activateCertificate(1001)).to.be.revertedWith("Invalid status transition");
  });
});
