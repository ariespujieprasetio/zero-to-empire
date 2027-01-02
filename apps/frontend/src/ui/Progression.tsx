import { useState } from "react";
import {
  progression,
  progressionCommand,
  nearbySocial,
  milestones,
  HOMES,
  VEHICLES,
  homeKinds,
  vehicleKinds,
  RESIDENTS,
  type ProgressAction,
  type GameState,
} from "@zte/game-core";

export function ProgressionPanel({
  state,
  changed,
}: {
  state: GameState;
  changed: () => void;
}) {
  const [message, setMessage] = useState("");
  const p = progression(state),
    id = state.settings.language === "id",
    t = (a: string, b: string) => (id ? a : b);
  const money = (n: number) => `Rp${n.toLocaleString(id ? "id-ID" : "en-US")}`;
  const vehicleNames = {
    bicycle: t("Sepeda", "Bicycle"),
    scooter: t("Skuter", "Scooter"),
    motorcycle: t("Motor", "Motorcycle"),
    car: t("Mobil", "Car"),
    van: "Van",
  };
  const homeNames = {
    townhouse: t("Rumah kota", "Townhouse"),
    apartment: t("Apartemen teluk", "Bay apartment"),
  };
  const run = (action: ProgressAction) => {
    const ok = progressionCommand(state, p.revision, action);
    setMessage(
      ok
        ? t("Berhasil. Progres tersimpan.", "Done. Progress saved.")
        : t(
            "Belum memenuhi syarat: cek lokasi, saldo, hubungan, sesi kerja, atau batas harian.",
            "Requirements not met: check location, funds, relationship, active work or daily limit.",
          ),
    );
    if (ok) changed();
  };
  const button = (label: string, action: ProgressAction, disabled = false) => (
    <button disabled={disabled} onClick={() => run(action)}>
      {label}
    </button>
  );
  const progressNames = {
    firstWage: t("Upah pertama", "First wage"),
    entrepreneur: t("Pemilik usaha", "Entrepreneur"),
    friend: t("Sahabat", "Friend"),
    home: t("Rumah sendiri", "Homeowner"),
    transport: t("Kendaraan sendiri", "Vehicle owner"),
    explorer: t("Jelajah teluk", "Bay explorer"),
    household: t("Rumah tangga opsional", "Optional household"),
  };
  return (
    <section aria-label={t("Kehidupan & perjalanan", "Life & travel")}>
      <h3>{t("Kehidupan & perjalanan", "Life & travel")}</h3>
      <p>
        {t("Area", "Area")}:{" "}
        {p.region === "town"
          ? "Kampung Residence"
          : p.region === "harbor"
            ? "Teluk Ranting"
            : t("Interior rumah", "Home interior")}
      </p>
      <p>
        {t(
          "Tujuan ini opsional; tidak ada penalti saat offline. Semua warga yang dapat berpasangan berusia 21+.",
          "These goals are optional; there are no offline penalties. All potential partners are adults aged 21+.",
        )}
      </p>
      <ul>
        {Object.entries(milestones(state)).map(([key, done]) => (
          <li key={key}>
            {done ? "✓" : "○"}{" "}
            {progressNames[key as keyof typeof progressNames]}
          </li>
        ))}
      </ul>
      {p.driving ? (
        <>
          <h4>
            {t("Mengendarai", "Driving")}: {vehicleNames[p.driving]}
          </h4>
          <p>
            {t(
              "W/S atau joystick atas/bawah: maju/mundur. A/D: belok. Spasi: rem. Tutup panel untuk berkendara; F membuka panel untuk turun.",
              "W/S or joystick up/down: forward/reverse. A/D: steer. Space: brake. Close panel to drive; F opens this panel to dismount.",
            )}
          </p>
          {button(t("Turun kendaraan", "Dismount vehicle"), {
            type: "dismount",
          })}
        </>
      ) : (
        <>
          <h4>{t("Transportasi distrik", "District transport")}</h4>
          <p>
            {t(
              "Dari Halte Selatan (22,5): feri Rp25.000 ke teluk, perlu 3 pengiriman, reputasi 15, atau 1 sesi usaha. Pulang dari dermaga (70,-10) gratis. Kendaraan dapat dikirim terpisah Rp15.000.",
              "From South Stop (22,5): Rp25,000 ferry to the bay, requiring 3 deliveries, reputation 15 or 1 business session. Return from dock (70,-10) is free. Vehicles can be shipped separately for Rp15,000.",
            )}
          </p>
          {button(
            p.region === "harbor"
              ? t("Pulang ke kampung", "Return to town")
              : t("Berangkat ke teluk", "Travel to bay"),
            { type: "travel" },
            p.region === "home",
          )}
          <h4>{t("Properti", "Property")}</h4>
          {homeKinds.map((home) => (
            <div key={home}>
              <p>
                {homeNames[home]} · ({HOMES[home].x},{HOMES[home].z}) ·{" "}
                {money(HOMES[home].price)}{" "}
                {p.homes[home] &&
                  `· ${t("Kondisi", "Condition")} ${p.homes[home]!.condition}%`}
              </p>
              {p.homes[home]
                ? button(
                    `${t("Masuk", "Enter")} ${homeNames[home]}`,
                    { type: "enterHome", home },
                    p.region === "home",
                  )
                : button(`${t("Beli", "Buy")} ${homeNames[home]}`, {
                    type: "buyHome",
                    home,
                  })}
            </div>
          ))}
          {p.interior && (
            <>
              <p>
                {t("Persediaan rumah", "Household supplies")}:{" "}
                {p.homes[p.interior]!.supplies}.{" "}
                {t(
                  "Istirahat menghabiskan satu bekal dan 2 kondisi; pemeliharaan hanya saat dipilih.",
                  "Rest consumes one supply and 2 condition; maintenance is charged only when chosen.",
                )}
              </p>
              {button(t("Keluar rumah", "Exit home"), { type: "exitHome" })}
              {button(t("Beli 7 bekal Rp35.000", "Buy 7 supplies Rp35,000"), {
                type: "supplies",
              })}
              {button(t("Rawat rumah Rp25.000", "Maintain home Rp25,000"), {
                type: "maintainHome",
              })}
              {button(
                t("Istirahat di rumah · 8 jam", "Rest at home · 8 hours"),
                { type: "homeRest" },
              )}
              {(p.partner?.married || p.child) &&
                button(
                  t(
                    "Waktu keluarga · 1 jam · 1 bekal",
                    "Family time · 1 hour · 1 supply",
                  ),
                  { type: "family" },
                )}
              {p.partner?.married && !p.child && (
                <>
                  <p>
                    {t(
                      "Adopsi opsional: setelah 3 hari menikah, kondisi rumah ≥70 dan 7 bekal. Biaya persiapan Rp150.000. Anak tidak menjadi kewajiban progres.",
                      "Optional adoption: after 3 married days, home condition ≥70 and 7 supplies. Preparation Rp150,000. A child is not required for progression.",
                    )}
                  </p>
                  {button(t("Sepakati adopsi anak", "Agree to adopt a child"), {
                    type: "adopt",
                  })}
                </>
              )}
            </>
          )}
          <h4>{t("Garasi", "Garage")}</h4>
          <p>
            {t(
              "Beli di Bengkel Karya (-22,10); kendaraan diparkir di jalur samping. Servis di bengkel/dermaga Rp15.000. Derek ke bengkel Rp10.000. Sepeda tidak memakai bahan bakar. Turun dan berjalan tetap gratis saat bahan bakar habis.",
              "Buy at Karya Workshop (-22,10); vehicles park in the side lane. Workshop/dock service Rp15,000. Tow to workshop Rp10,000. Bicycles need no fuel. Dismounting and walking remain free when fuel runs out.",
            )}
          </p>
          {vehicleKinds.map((vehicle) => {
            const v = p.vehicles[vehicle];
            return (
              <div key={vehicle}>
                <p>
                  {vehicleNames[vehicle]} · {money(VEHICLES[vehicle].price)}{" "}
                  {v &&
                    `· ${v.region} (${v.x.toFixed(1)},${v.z.toFixed(1)}) · ${t("Bahan bakar", "Fuel")} ${v.fuel.toFixed(0)}% · ${t("Kondisi", "Condition")} ${v.condition.toFixed(0)}% · ${v.distance.toFixed(0)} m`}
                </p>
                {!v ? (
                  button(`${t("Beli", "Buy")} ${vehicleNames[vehicle]}`, {
                    type: "buyVehicle",
                    vehicle,
                  })
                ) : (
                  <>
                    {button(`${t("Naik", "Mount")} ${vehicleNames[vehicle]}`, {
                      type: "mount",
                      vehicle,
                    })}
                    {button(
                      `${t("Servis", "Service")} ${vehicleNames[vehicle]}`,
                      { type: "service", vehicle },
                    )}
                    {button(`${t("Derek", "Tow")} ${vehicleNames[vehicle]}`, {
                      type: "tow",
                      vehicle,
                    })}
                    {button(
                      `${t("Kirim ke distrik ini", "Ship to this district")} · ${vehicleNames[vehicle]}`,
                      { type: "ship", vehicle },
                    )}
                  </>
                )}
              </div>
            );
          })}
          <h4>{t("Hubungan", "Relationships")}</h4>
          <p>
            {t(
              "Bertemu warga yang sedang berjalan atau bersosialisasi dalam jarak 3 meter. Waktu bersama dan hadiah berbagi batas harian dengan percakapan lama.",
              "Meet walking/socialising residents within 3 metres. Quality time and gifts share the existing daily conversation limit.",
            )}
          </p>
          {nearbySocial(state).map((n) => (
            <div key={n.id}>
              <p>
                {n.name} · 21+ · {t("Kedekatan", "Bond")}{" "}
                {state.district?.bonds[n.id] ?? 0}/100 ·{" "}
                {n.personality === "careful"
                  ? t("Memilih tetap berteman", "Prefers friendship")
                  : t(
                      "Terbuka untuk pasangan jika kedekatan ≥40",
                      "Open to dating at bond ≥40",
                    )}
              </p>
              {button(`${t("Waktu bersama", "Quality time")} · ${n.name}`, {
                type: "social",
                id: n.id,
                choice: "time",
              })}
              {button(`${t("Hadiah Rp10.000", "Gift Rp10,000")} · ${n.name}`, {
                type: "social",
                id: n.id,
                choice: "gift",
              })}
              {button(`${t("Minta maaf", "Apologise")} · ${n.name}`, {
                type: "social",
                id: n.id,
                choice: "apologize",
              })}
              {!p.partner &&
                button(
                  `${t("Ajukan hubungan", "Ask to date")} · ${n.name}`,
                  { type: "social", id: n.id, choice: "date" },
                  n.personality === "careful",
                )}
            </div>
          ))}
          {p.partner && (
            <>
              <p>
                {t("Pasangan", "Partner")}:{" "}
                {RESIDENTS.find((n) => n.id === p.partner!.id)?.name} ·{" "}
                {p.partner.married
                  ? t("Menikah", "Married")
                  : t("Berpacaran", "Dating")}
              </p>
              {!p.partner.married && (
                <>
                  <p>
                    {t(
                      "Menikah: bertemu pasangan, kedekatan ≥75, berpacaran 3 hari, memiliki rumah. Upacara Rp100.000.",
                      "Marriage: meet partner, bond ≥75, dating for 3 days, own a home. Ceremony Rp100,000.",
                    )}
                  </p>
                  {button(
                    t("Ajukan pernikahan bersama", "Propose mutual marriage"),
                    { type: "marry" },
                  )}
                </>
              )}
              {button(t("Berpisah secara baik-baik", "Separate amicably"), {
                type: "separate",
              })}
            </>
          )}
          {p.child && (
            <p>
              {t(
                "Anggota keluarga: satu anak angkat. Aktivitas keluarga tersedia di rumah; tidak ada penalti offline.",
                "Family member: one adopted child. Family activities are available at home; no offline penalties.",
              )}
            </p>
          )}
        </>
      )}
      {button(t("Pulihkan posisi aman", "Recover safe position"), {
        type: "recover",
      })}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
