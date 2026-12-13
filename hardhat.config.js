require("@nomicfoundation/hardhat-toolbox");

// Hanya jaringan lokal. Tidak ada private key di repository.
module.exports = {
  solidity: "0.8.24",
  networks: { localhost: { url: "http://127.0.0.1:8545" } },
};
