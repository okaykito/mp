// const CertificateStorage = artifacts.require("CertificateStorage");
// module.exports = function (deployer) {
// deployer.deploy(CertificateStorage);
// };

// const FileStorage = artifacts.require("FileStorage");

// module.exports = function (deployer) {
//   deployer.deploy(FileStorage);
// };

const CertificateStorage = artifacts.require("CertificateStorage");

module.exports = function (deployer) {
  deployer.deploy(CertificateStorage);
};

