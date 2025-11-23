const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  console.log("🧪 Testing Commission Calculations...\n");

  // Get signers
  const [owner, referrer, user, topReferrer] = await ethers.getSigners();

  // Mock USDT (for testing)
  console.log("📦 Deploying mock USDT...");
  const MockUSDT = await ethers.getContractFactory("MockUSDT");
  const usdt = await MockUSDT.deploy();
  await usdt.deployed();
  console.log("✅ Mock USDT deployed to:", usdt.address);

  // Deploy PBACK Commissions
  console.log("\n🚀 Deploying PBACK Commissions...");
  const PBACKCommissions = await ethers.getContractFactory(
    "PBACKCommissions"
  );
  const pback = await PBACKCommissions.deploy(usdt.address, owner.address);
  await pback.deployed();
  console.log("✅ PBACK Commissions deployed to:", pback.address);

  // Mint USDT to users
  console.log("\n💰 Minting USDT...");
  const amount = ethers.utils.parseUnits("1000", 6); // 1000 USDT
  await usdt.mint(user.address, amount);
  console.log("✅ Minted 1000 USDT to user");

  // Register users
  console.log("\n👤 Registering users...");
  await pback.connect(referrer).registerUser(owner.address);
  console.log("✅ Referrer registered");

  await pback.connect(user).registerUser(referrer.address);
  console.log("✅ User registered with referrer");

  await pback.connect(topReferrer).registerUser(owner.address);
  console.log("✅ Top referrer registered");

  // Set top referral status
  console.log("\n⭐ Setting top referral status...");
  await pback.updateTopReferrals([topReferrer.address]);
  console.log("✅ Top referrer status set");

  // Set binary positions
  console.log("\n🎯 Setting binary positions...");
  await pback.connect(user).setBinaryPosition(true); // left
  await pback.connect(user).setBinaryPosition(false); // right
  console.log("✅ Binary positions set (1:1 match)");

  // Approve USDT for payment
  console.log("\n🔐 Approving USDT...");
  await usdt
    .connect(user)
    .approve(pback.address, ethers.utils.parseUnits("500", 6));
  console.log("✅ USDT approved");

  // Process payment
  console.log("\n💳 Processing payment of 100 USDT...");
  const paymentAmount = ethers.utils.parseUnits("100", 6);

  const tx = await pback
    .connect(user)
    .processPayment(referrer.address, paymentAmount);
  await tx.wait();
  console.log("✅ Payment processed");

  // Calculate expected commissions
  console.log("\n📊 Commission Breakdown (100 USDT):");
  const commissions = await pback.calculateCommissions(
    paymentAmount,
    user.address,
    referrer.address
  );

  console.log(`  Direct Referral (20%): ${ethers.utils.formatUnits(commissions.directComm, 6)} USDT`);
  console.log(`  Binary Commission (20%): ${ethers.utils.formatUnits(commissions.binaryComm, 6)} USDT`);
  console.log(`  5-Level Matrix (50%): ${ethers.utils.formatUnits(commissions.matrixComm, 6)} USDT`);
  console.log(`  Top Referral (10%): ${ethers.utils.formatUnits(commissions.topRefComm, 6)} USDT`);
  console.log(`  ─────────────────────────────────`);
  console.log(`  Total: ${ethers.utils.formatUnits(commissions.totalComm, 6)} USDT`);

  // Check commissions earned
  console.log("\n👥 Commissions Earned:");
  const referrerComm = await pback.getCommissionsEarned(referrer.address);
  const userComm = await pback.getCommissionsEarned(user.address);

  console.log(
    `  Referrer: ${ethers.utils.formatUnits(referrerComm, 6)} USDT`
  );
  console.log(`  User: ${ethers.utils.formatUnits(userComm, 6)} USDT`);

  // Get stats
  console.log("\n📈 Contract Stats:");
  const stats = await pback.getStats();
  console.log(
    `  Transactions Processed: ${stats.transactionsProcessed.toString()}`
  );
  console.log(
    `  Total Distributed: ${ethers.utils.formatUnits(stats.totalDistributed, 6)} USDT`
  );
  console.log(
    `  Contract Balance: ${ethers.utils.formatUnits(stats.contractBalance, 6)} USDT`
  );

  console.log("\n✅ Test completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
