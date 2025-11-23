const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying PBACK Commissions Contract...");

  // Configuration
  const USDT_ADDRESS = "0xc2132D05D31c914a87C6611C10748AEb04B58e8F"; // Polygon USDT
  const [deployer] = await ethers.getSigners();
  const adminWallet = deployer.address; // Or set to your admin address

  console.log("📍 Deployer address:", deployer.address);
  console.log("🔑 Admin wallet:", adminWallet);
  console.log("💵 USDT address:", USDT_ADDRESS);

  // Deploy contract
  const PBACKCommissions = await hre.ethers.getContractFactory(
    "PBACKCommissions"
  );

  const contract = await PBACKCommissions.deploy(USDT_ADDRESS, adminWallet);
  await contract.deployed();

  console.log("✅ PBACK Commissions deployed to:", contract.address);

  // Verify on Polygonscan
  console.log("\n📝 To verify on Polygonscan, run:");
  console.log(`npx hardhat verify --network polygon ${contract.address} "${USDT_ADDRESS}" "${adminWallet}"`);

  // Save deployment info
  const deploymentInfo = {
    network: "Polygon",
    contractAddress: contract.address,
    usdtAddress: USDT_ADDRESS,
    adminWallet: adminWallet,
    deployerAddress: deployer.address,
    deploymentDate: new Date().toISOString(),
    blockNumber: await ethers.provider.getBlockNumber(),
  };

  const fs = require("fs");
  fs.writeFileSync(
    "./deployments.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n✅ Deployment info saved to deployments.json");
  console.log("\n🎉 Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
