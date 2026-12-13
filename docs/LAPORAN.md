# Laporan Prototipe – CertificateRegistry

## 1. Deployment
| Item | Nilai |
|---|---|
| Lingkungan | Remix VM (Cancun) / Hardhat local node (chainId 31337) |
| Compiler | Solidity ^0.8.20 (0.8.24) |
| Contract address (Remix) | `0xd9145CCE52D386f254917e481eB44e9943F39138` |
| Admin | `0x5B38Da6a701c568545dCfcB03FcB875f56beddC4` |
| Tx deploy | `0x1b74220b2c457fc22acf36448b7252e371659f51f1b56f47dc1dda092dc28cea` (block 1, gas 1.239.559) |
| ABI | lihat `abi.json` / `deployment.json` |

## 2. Pemetaan Skenario Uji
| No | Skenario | Expected | Test Hardhat | Bukti Remix |
|---|---|---|---|---|
| 1 | Deploy | Berhasil; admin terinisialisasi | T1 | tx deploy + panggil `admin` |
| 2 | Create valid | State tersimpan; event terbit | T2 | tx `0x0be3b4f9…fea1a` (block 2, gas 97.373) |
| 3 | Read | Nilai sesuai | T3 | call `certificates(1001)` |
| 4 | Unauthorized | Revert "Access denied: Admin only" | T4 | (screenshot) |
| 5 | Input invalid/duplikat | Revert sesuai rule | T5, T5b | (screenshot) |
| 6 | Transisi valid | Status berubah; event terbit | T6 | (screenshot) |
| + | Invalid state transition | Revert | T7 | (screenshot) |

## 3. Urutan Demo Remix (Account 1 = admin, Account 2 = non-admin)
| No | Aksi | Hasil yang diharapkan |
|---|---|---|
| 1 | `createCertificate(1001, "CERT-SMK-2026-001-ABC123XYZ")` | Sukses, event `CertificateCreated` |
| 2 | `certificates(1001)` | owner = admin, status 0 |
| 3 | `revokeCertificate(1001)` (masih Draft) | Gagal: Certificate is not active |
| 4 | Account 2: `createCertificate(2001,"x")` | Gagal: Access denied: Admin only |
| 5 | Account 2: `activateCertificate(1001)` | Gagal: Access denied: Admin only |
| 6 | `createCertificate(1001,"x")` | Gagal: Certificate already exists |
| 7 | `createCertificate(0,"x")` | Gagal: Invalid certificate ID |
| 8 | `createCertificate(2001,"")` | Gagal: Hash cannot be empty |
| 9 | `activateCertificate(9999)` | Gagal: Certificate not found |
| 10 | `activateCertificate(1001)` | Sukses, event status = 1 |
| 11 | `verifyCertificate(1001)` | true, hash, 1 |
| 12 | `activateCertificate(1001)` lagi | Gagal: Invalid status transition |
| 13 | `revokeCertificate(1001)` | Sukses, event status = 2 |
| 14 | `verifyCertificate(1001)` | false, hash, 2 |
| 15 | `revokeCertificate(1001)` lagi | Gagal: Certificate is not active |

Tempel screenshot masing-masing langkah di bawah ini (konsol Remix atau output `npm run interact`).

## 4. Bukti Transaksi
- Sukses: create, activate, revoke (hash transaksi + event pada *logs*).
- Gagal: langkah 3–9, 12, 15 (pesan revert).
- _(tempel screenshot)_

## 5. Pertimbangan Keamanan
- **Access control:** modifier `onlyAdmin` pada seluruh fungsi yang mengubah state.
- **Validasi input:** id, panjang hash (1–128 byte), duplikasi, keberadaan data.
- **State machine:** transisi dicek eksplisit; Revoked bersifat final.
- **Reentrancy / overflow:** tidak ada transfer ETH atau panggilan eksternal; Solidity ≥0.8 memiliki checked arithmetic.
- **Privasi:** hanya hash yang disimpan on-chain; seluruh data on-chain bersifat publik.

## 6. Keterbatasan
- Admin tunggal dan tidak dapat dipindahkan (single point of failure; kehilangan kunci = kontrak tidak dapat dikelola). Belum ada multisig/RBAC.
- Field `owner` selalu sama dengan admin karena hanya admin yang membuat sertifikat; belum ada alamat pemegang sertifikat.
- Draft tidak dapat langsung dicabut; Revoked tidak dapat dipulihkan.
- `verifyCertificate` revert untuk id yang tidak ada (aplikasi harus menangani).
- Hash berupa `string` (lebih mahal daripada `bytes32`); format hash tidak divalidasi.
- Keaslian dokumen di luar blockchain tidak diverifikasi oleh kontrak.
- Belum ada front-end, belum diuji di testnet publik, belum diaudit.

## 7. Pekerjaan Lanjutan
Parameter `holder` untuk pemegang sertifikat, `transferAdmin`/multisig, `bytes32` untuk hash, front-end verifikasi (ethers + QR), deploy ke testnet Sepolia, analisis statis (Slither), laporan gas.
