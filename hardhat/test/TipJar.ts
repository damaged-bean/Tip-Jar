import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("TipJar 전체 테스트", () => {
  let viem: any;
  before(async () => { ({ viem } = await network.connect()); });

  it("초기 totalRaised는 0, owner는 배포자", async () => {
    const [w] = await viem.getWalletClients();
    const jar = await viem.deployContract("TipJar");
    assert.equal(await jar.read.totalRaised(), 0n);
    assert.equal((await jar.read.owner()).toLowerCase(), w.account.address.toLowerCase());
  });

  it("tip 하면 누적 + 내역 저장", async () => {
    const [w] = await viem.getWalletClients();
    const jar = await viem.deployContract("TipJar");
    await jar.write.tip(["감사합니다"], { value: parseEther("0.01") });
    assert.equal(await jar.read.totalRaised(), parseEther("0.01"));
    const tips = await jar.read.getTips();
    assert.equal(tips.length, 1);
    assert.equal(tips[0].note, "감사합니다");
    assert.equal(tips[0].amount, parseEther("0.01"));
    assert.equal(tips[0].from.toLowerCase(), w.account.address.toLowerCase());
  });

  it("여러 번 tip 누적", async () => {
    const jar = await viem.deployContract("TipJar");
    await jar.write.tip(["1"], { value: parseEther("0.01") });
    await jar.write.tip(["2"], { value: parseEther("0.02") });
    assert.equal(await jar.read.totalRaised(), parseEther("0.03"));
  });

  it("0 ETH tip은 거부", async () => {
    const jar = await viem.deployContract("TipJar");
    await assert.rejects(jar.write.tip(["꽝"], { value: 0n }));
  });

  it("200자 초과 메모는 거부", async () => {
    const jar = await viem.deployContract("TipJar");
    await assert.rejects(jar.write.tip(["x".repeat(201)], { value: parseEther("0.01") }));
  });

  it("비소유자는 withdraw 불가", async () => {
    const [, other] = await viem.getWalletClients();
    const jar = await viem.deployContract("TipJar");
    await jar.write.tip(["gg"], { value: parseEther("0.01") });
    await assert.rejects(jar.write.withdraw({ account: other.account }));
  });

  it("잔액 0일 때 withdraw 거부", async () => {
    const jar = await viem.deployContract("TipJar");
    await assert.rejects(jar.write.withdraw());
  });

  it("소유자 withdraw 성공 (전액 인출)", async () => {
    const pub = await viem.getPublicClient();
    const jar = await viem.deployContract("TipJar");
    await jar.write.tip(["gg"], { value: parseEther("0.05") });
    await jar.write.withdraw();
    const bal = await pub.getBalance({ address: jar.address });
    assert.equal(bal, 0n);
  });

  it("Tipped 이벤트 발생", async () => {
    const jar = await viem.deployContract("TipJar");
    await jar.write.tip(["이벤트"], { value: parseEther("0.01") });
    const logs = await jar.getEvents.Tipped();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].args.note, "이벤트");
  });
});