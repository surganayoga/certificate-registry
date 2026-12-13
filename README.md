# CertificateRegistry – Prototipe Smart Contract (IF219 Tugas 7)

Registri sertifikat berbasis hash data. Siklus status: **Draft → Active → Revoked**.

**Kelompok:** (isi nama & NIM anggota)

## Fungsi
| Fungsi | Akses | Efek |
|---|---|---|
| `createCertificate(id, dataHash)` | admin | Buat sertifikat (Draft); event `CertificateCreated` |
| `activateCertificate(id)` | admin | Draft → Active; event `CertificateStatusChanged` |
| `revokeCertificate(id)` | admin | Active → Revoked; event `CertificateStatusChanged` |
| `verifyCertificate(id)` | publik (view) | Mengembalikan (isAktif, dataHash, status) |
| `certificates(id)`, `admin()` | publik (view) | Baca state |

**Validasi:** id > 0; hash tidak kosong dan ≤ 128 byte; id tidak boleh duplikat; sertifikat harus ada; transisi status harus valid. Semua pengecekan memakai `require` dengan pesan jelas.

## Cara 1 – Remix (demo langsung)
1. Buka https://remix.ethereum.org, buat `CertificateRegistry.sol`, tempel isi `contracts/CertificateRegistry.sol`.
2. Tab **Solidity Compiler**: compiler 0.8.x → Compile. Tombol **ABI** menyalin ABI.
3. Tab **Deploy & Run**: Environment *Remix VM (Cancun)* → Account 1 → Deploy.
4. Jalankan urutan uji pada `docs/LAPORAN.md` bagian 3 (ganti Account di dropdown untuk uji unauthorized). Untuk transaksi gagal, klik **Send Transaction** pada peringatan "likely to fail".

## Cara 2 – Hardhat (otomatis, direkomendasikan untuk bukti pengujian)
Prasyarat: Node.js 18+.
```bash
npm install
npx hardhat compile
npx hardhat test          # 8 test: normal + gagal

npx hardhat node          # terminal 1 (biarkan hidup)
npm run deploy            # terminal 2: cetak contract address, tulis deployment.json
npm run interact          # terminal 2: 3 tx sukses + 5 tx gagal via ethers
```

## Integrasi
`scripts/interact.js` memanggil kontrak lewat `ethers.Contract(address, abi, signer)` dengan alamat dan ABI dari `deployment.json`. Hanya akun uji lokal yang dipakai; tidak ada private key nyata di repository.

## Dokumentasi
`docs/LAPORAN.md`: pemetaan uji, bukti transaksi, keamanan, keterbatasan.
