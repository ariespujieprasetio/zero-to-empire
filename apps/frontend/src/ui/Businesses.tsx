import { useState } from "react";
import {
  BUSINESSES,
  businessCommand,
  businessDemand,
  businessReport,
  businessTask,
  atBusiness,
  type BusinessAction,
  type BusinessKind,
  type GameState,
} from "@zte/game-core";

export function Businesses({
  state,
  venue,
  changed,
}: {
  state: GameState;
  venue?: string;
  changed: () => void;
}) {
  const [selected, select] = useState<BusinessKind>("coffee");
  const [amount, setAmount] = useState("200000"),
    [price, setPrice] = useState("12000"),
    [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const id = state.settings.language === "id",
    t = (a: string, b: string) => (id ? a : b);
  const names = {
    coffee: t("Kedai kopi", "Coffee shop"),
    market: "Minimarket",
    laundry: "Laundry",
  };
  const kind =
    (Object.keys(BUSINESSES) as BusinessKind[]).find(
      (k) => BUSINESSES[k].venue === venue,
    ) ?? selected;
  if (venue && !Object.values(BUSINESSES).some((c) => c.venue === venue))
    return null;
  const b = state.businesses?.[kind],
    config = BUSINESSES[kind],
    onsite = atBusiness(state, kind),
    a = b?.active;
  const rupiah = (n: number) => `Rp${n.toLocaleString(id ? "id-ID" : "en-US")}`;
  const run = (action: BusinessAction) => {
    const ok = businessCommand(state, kind, b?.revision ?? 0, action);
    setMessage(
      ok
        ? t("Perubahan tersimpan.", "Changes saved.")
        : t(
            "Belum memenuhi syarat. Periksa lokasi, kas, stok, jam, energi, atau sesi aktif.",
            "Requirements not met. Check location, cash, stock, hours, energy or active session.",
          ),
    );
    if (ok) changed();
  };
  const button = (label: string, action: BusinessAction, disabled = false) => (
    <button disabled={disabled} onClick={() => run(action)}>
      {label}
    </button>
  );
  const inputs =
    kind === "coffee"
      ? [t("Biji kopi", "Coffee beans"), t("Susu", "Milk")]
      : kind === "market"
        ? [t("Air mineral", "Water"), t("Camilan", "Snacks")]
        : [t("Deterjen", "Detergent"), t("Kemasan", "Packaging")];
  const labels: Record<string, string> = {
    espresso: "Espresso",
    milk: t("Susu", "Milk"),
    serve: t("Sajikan", "Serve"),
    water: t("Pindai air", "Scan water"),
    "two-snacks": t("Pindai 2 camilan", "Scan 2 snacks"),
    sort: t("Pisahkan warna", "Sort colours"),
    wash: t("Cuci", "Wash"),
    dry: t("Keringkan & kemas", "Dry & pack"),
  };
  const task = b ? businessTask(kind, b) : undefined;
  const report = b ? businessReport(b) : undefined;
  return (
    <section aria-label={t("Usaha", "Businesses")}>
      <h3>
        {t("Usaha", "Businesses")} · {names[kind]}
      </h3>
      {!venue && (
        <nav>
          {(Object.keys(BUSINESSES) as BusinessKind[]).map((k) => (
            <button
              key={k}
              aria-pressed={kind === k}
              onClick={() => {
                select(k);
                setMessage("");
              }}
            >
              {names[k]}
            </button>
          ))}
        </nav>
      )}
      <p>
        {t("Lokasi konter sewa", "Leased counter")}: {config.venue} ({config.x},{" "}
        {config.z}). 08:00–20:00.{" "}
        {t(
          "Satu sesi per hari per usaha. Modal terpisah dari dompet. Tidak ada pendapatan offline.",
          "One session per day per business. Separate capital. No offline income.",
        )}
      </p>
      <label>
        {t("Jumlah modal / transfer", "Capital / transfer amount")}
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>
      {!b ? (
        <>
          <p>
            {t(
              "Modal minimum Rp150.000. Izin Rp15.000 + sewa 7 hari Rp30.000; peralatan dan stok dibeli terpisah.",
              "Minimum capital Rp150,000. Licence Rp15,000 + 7-day rent Rp30,000; equipment and stock purchased separately.",
            )}
          </p>
          {button(
            t("Buka usaha", "Open business"),
            { type: "open", amount: Number(amount) },
            !onsite,
          )}
        </>
      ) : (
        <>
          <p>
            {t("Kas usaha", "Business cash")}:{" "}
            <b data-testid="business-cash">{rupiah(report!.cash)}</b> ·{" "}
            {t("Stok (nilai biaya)", "Inventory at cost")}:{" "}
            {rupiah(report!.inventory)} · WIP: {rupiah(report!.wip)} ·{" "}
            {t("Dalam pengiriman", "In transit")}: {rupiah(report!.transit)}
          </p>
          <p>
            {t("Laporan kumulatif", "Lifetime report")}:{" "}
            {t("Pendapatan", "Revenue")} {rupiah(report!.revenue)} − COGS{" "}
            {rupiah(report!.cogs)} − {t("beban", "expenses")}{" "}
            {rupiah(report!.expenses)} = {t("laba/rugi", "profit/loss")}{" "}
            <b>{rupiah(report!.profit)}</b>.
          </p>
          <p>
            {t(
              "Sewa dibebankan saat pembayaran; peralatan adalah aset. Modal dan penarikan bukan pendapatan/beban.",
              "Rent is expensed when paid; equipment is an asset. Funding and withdrawals are not revenue/expenses.",
            )}
          </p>
          {button(t("Tambah modal", "Add capital"), {
            type: "fund",
            amount: Number(amount),
          })}
          {button(t("Tarik ke dompet", "Withdraw to wallet"), {
            type: "withdraw",
            amount: Number(amount),
          })}
          {!b.equipment &&
            button(
              `${t("Beli peralatan", "Buy equipment")} ${rupiah(config.equipment)}`,
              { type: "equipment" },
              !onsite,
            )}
          <p>
            {t("Sewa tersisa", "Lease remaining")}:{" "}
            {Math.max(0, Math.ceil((b.leaseUntil - state.seconds) / 3600))}{" "}
            {t("hari", "days")} · {t("Kondisi", "Condition")} {b.condition}% ·{" "}
            {t("Kepuasan", "Satisfaction")} {b.satisfaction}%
          </p>
          {b.leaseUntil <= state.seconds &&
            button(t("Perpanjang 7 hari Rp30.000", "Renew 7 days Rp30,000"), {
              type: "renew",
            })}
          {button(
            t("Perawatan Rp10.000", "Maintenance Rp10,000"),
            { type: "maintenance" },
            !!a || b.condition === 100,
          )}
          <label>
            {t("Harga per unit / paket", "Price per unit / basket")}
            <input
              type="number"
              min="1000"
              max="50000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          {button(
            t("Terapkan harga", "Set price"),
            { type: "price", amount: Number(price) },
            !!a,
          )}
          <p>
            {t("Harga aktif", "Current price")}: {rupiah(b.price)} ·{" "}
            {t("Permintaan hari ini", "Today's demand")}:{" "}
            {businessDemand(state, kind)} ·{" "}
            {t(
              "Pesaing diskon setiap hari ke-3 dalam siklus 7 hari; harga dan kepuasan memengaruhi permintaan.",
              "Competitor discounts every third day of a 7-day cycle; price and satisfaction affect demand.",
            )}
          </p>
          {button(
            t("Promosi 2 hari Rp10.000", "2-day campaign Rp10,000"),
            { type: "marketing" },
            b.marketingUntil > state.seconds,
          )}
          <h4>{t("Pemasok & stok", "Suppliers & inventory")}</h4>
          <p>
            {t(
              "Pengiriman reguler 30 menit game (60 saat gangguan); ekspres +10%, tersedia langsung untuk diterima di konter.",
              "Regular delivery: 30 game minutes (60 during disruption); express +10%, ready immediately for collection at the counter.",
            )}
          </p>
          {(["a", "b"] as const).map((slot, i) => (
            <div key={slot}>
              <p>
                {inputs[i]}: {b.stock[slot].qty} ·{" "}
                {t("Pemakaian per unit", "Per unit")}: {config.recipe[i]}
              </p>
              {button(
                `${t("Pesan 10", "Order 10")} ${inputs[i]} (${rupiah(config.inputs[i] * 10)})`,
                { type: "order", slot, qty: 10, express: false },
              )}
              {button(
                `${t("Ekspres 10", "Express 10")} ${inputs[i]} (${rupiah(config.inputs[i] * 11)})`,
                { type: "order", slot, qty: 10, express: true },
              )}
            </div>
          ))}
          <p>
            {t("Pengiriman tertunda", "Pending shipments")}:{" "}
            {b.shipments.length}
          </p>
          {button(
            t("Terima stok", "Receive stock"),
            { type: "receive" },
            !onsite || !b.shipments.some((p) => p.readyAt <= state.seconds),
          )}
          <h4>{t("Tim & operasi", "Team & operations")}</h4>
          <p>
            {t(
              "Rekrut Rp10.000/orang. Staf: +2 kapasitas, Rp10.000/sesi. Manajer: Rp15.000/sesi; buka setelah 3 sesi dan kepuasan ≥50. Upah hanya saat sesi dimulai.",
              "Recruitment Rp10,000/person. Worker: +2 capacity, Rp10,000/session. Manager: Rp15,000/session; unlock at 3 completed sessions and satisfaction ≥50. Wages charged at session start only.",
            )}
          </p>
          {(["worker", "manager"] as const).map((role) => (
            <span key={role}>
              {button(
                `${b[role] ? t("Berhentikan", "Dismiss") : t("Rekrut", "Hire")} ${role === "worker" ? t("staf", "worker") : t("manajer", "manager")}`,
                { type: "staff", role, hire: !b[role] },
                !!a,
              )}
            </span>
          ))}
          <p>
            {t("Biaya utilitas/sesi", "Utilities/session")}:{" "}
            {rupiah(config.utilities)}.{" "}
            {t(
              "Butuh energi ≥30, lapar ≥15, stok, peralatan, sewa aktif, kondisi ≥30, dan bebas kontrak kerja lain.",
              "Requires energy ≥30, hunger ≥15, stock, equipment, active lease, condition ≥30, and no other active job.",
            )}
          </p>
          {!a ? (
            <>
              {button(
                t("Mulai sesi pemilik", "Start owner session"),
                { type: "start", automatic: false },
                !onsite,
              )}
              {button(
                t("Mulai sesi manajer", "Start manager session"),
                { type: "start", automatic: true },
                !b.manager,
              )}
            </>
          ) : (
            <>
              <p>
                {t("Pesanan", "Order")}: {a.units} · {t("Langkah", "Step")}{" "}
                {a.step}/3 · {t("Kesalahan", "Mistakes")} {a.mistakes}.{" "}
                {t(
                  "Kesalahan mengurangi unit terjual; stok tetap terpakai.",
                  "Mistakes reduce units sold; stock is still consumed.",
                )}
              </p>
              {!a.automatic && a.step < 3 && (
                <>
                  <p>
                    {kind === "coffee"
                      ? t(
                          "Resep: espresso → susu → sajikan.",
                          "Recipe: espresso → milk → serve.",
                        )
                      : kind === "market"
                        ? t(
                            `Paket: 1 air + 2 camilan. Pembayaran Rp50.000, harga paket ${rupiah(a.price)}.`,
                            `Basket: 1 water + 2 snacks. Payment Rp50,000, basket price ${rupiah(a.price)}.`,
                          )
                        : t(
                            "Alur: pisahkan warna → cuci → tunggu 1 jam game → keringkan & kemas.",
                            "Process: sort → wash → wait 1 game hour → dry & pack.",
                          )}
                  </p>
                  {a.readyAt > state.seconds ? (
                    button(
                      t("Tunggu mesin selesai", "Wait for machine"),
                      { type: "wait" },
                      !onsite,
                    )
                  ) : kind === "market" && a.step === 2 ? (
                    <>
                      <label>
                        {t("Kembalian", "Change")}
                        <input
                          type="number"
                          value={answer}
                          onChange={(e) => setAnswer(e.target.value)}
                        />
                      </label>
                      {button(
                        t("Konfirmasi kembalian", "Confirm change"),
                        { type: "answer", id: a.id, step: a.step, answer },
                        !onsite,
                      )}
                    </>
                  ) : (
                    (kind === "coffee"
                      ? ["espresso", "milk", "serve"]
                      : kind === "market"
                        ? ["water", "two-snacks"]
                        : ["sort", "wash", "dry"]
                    ).map((option) => (
                      <span key={option}>
                        {button(
                          labels[option],
                          {
                            type: "answer",
                            id: a.id,
                            step: a.step,
                            answer: option,
                          },
                          !onsite,
                        )}
                      </span>
                    ))
                  )}
                  <span className="sr-only">
                    {task ? t("Sesi aktif", "Active session") : ""}
                  </span>
                </>
              )}
              {(a.automatic || a.step === 3) &&
                button(
                  a.automatic
                    ? t("Evaluasi 4 jam kerja", "Evaluate 4 working hours")
                    : t("Selesaikan penjualan", "Complete sales"),
                  { type: "finish" },
                )}
              {button(
                t(
                  "Batalkan & catat kerugian stok",
                  "Cancel & record stock loss",
                ),
                { type: "cancel" },
              )}
            </>
          )}
          <details>
            <summary>
              {t("Rincian biaya & jurnal", "Expense breakdown & journal")}
            </summary>
            <p>
              {t(
                "Sewa / utilitas / upah / promosi / kerugian / izin",
                "Rent / utilities / wages / marketing / loss / licence",
              )}
              :{" "}
              {[
                report!.rent,
                report!.utilities,
                report!.wages,
                report!.marketing,
                report!.loss,
                report!.license,
              ]
                .map(rupiah)
                .join(" / ")}
            </p>
            <ul>
              {b.journal
                .slice(-12)
                .reverse()
                .map((j) => (
                  <li key={j.id}>
                    #{j.id} {j.reason}:{" "}
                    {j.lines
                      .map((l) => `${l.account} ${rupiah(l.amount)}`)
                      .join(" · ")}
                  </li>
                ))}
            </ul>
          </details>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
