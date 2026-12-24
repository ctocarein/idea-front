import { describe, expect, it } from "vitest";

import {
  MOMENTS,
  isMoment,
  isSprintId,
  momentAfterClosing,
  momentAfterOpening,
  paymentMode,
  reached,
  scoreOf,
  sprintState,
  sprintToOpen,
} from "./logic";
import { YAO } from "./yao";

describe("histoire de démonstration (M. Yao)", () => {
  it("reconnaît les étapes", () => {
    expect(MOMENTS).toEqual(["c0", "s1", "v1", "s2", "v2", "s3"]);
    expect(isMoment("v2")).toBe(true);
    expect(isMoment("x")).toBe(false);
    expect(isMoment(undefined)).toBe(false);
    expect(isSprintId("s3")).toBe(true);
    expect(isSprintId("s4")).toBe(false);
  });

  it("retrouve les scores du canevas", () => {
    const c = YAO.comprehension.radar;
    expect(scoreOf(c.words)).toBe(57);
    expect(scoreOf(c.proofs)).toBe(51);
    expect(scoreOf(YAO.moments.v1.radar.proofs)).toBe(63);
    expect(scoreOf(YAO.moments.v1.radar.words)).toBe(65);
    expect(scoreOf(YAO.moments.v2.radar.proofs)).toBe(63);
  });

  it("fait avancer l'histoire comme le back", () => {
    expect(momentAfterClosing("s1")).toBe("v1");
    expect(momentAfterClosing("s2")).toBe("v2");
    expect(momentAfterClosing("s3")).toBeNull();
    expect(momentAfterOpening("s1")).toBe("s1");
    expect(momentAfterOpening("s2")).toBe("s2");
    expect(momentAfterOpening("s3")).toBe("s3");
    expect(reached("v2", "s2")).toBe(true);
    expect(reached("s1", "v1")).toBe(false);
  });

  it("situe chaque sprint à chaque étape", () => {
    expect(sprintState(YAO.moments.s1, "s1")).toBe("current");
    expect(sprintState(YAO.moments.s1, "s2")).toBe("upcoming");
    expect(sprintState(YAO.moments.v1, "s1")).toBe("closed");
    expect(sprintState(YAO.moments.s3, "s3")).toBe("current");
  });

  it("garde des données cohérentes", () => {
    for (const moment of MOMENTS) {
      const snapshot = YAO.moments[moment];
      // Une grille clients a autant de cases que de semaines.
      for (const row of snapshot.customers.rows) expect(row.cells).toHaveLength(snapshot.customers.weeks);
      // Le verdict en attente porte sur un sprint clos.
      if (snapshot.pendingVerdict) expect(snapshot.closed).toContain(snapshot.pendingVerdict);
    }
    expect(YAO.moments.c0.subscribed).toBe(false);
    expect(MOMENTS.filter((m) => m !== "c0").every((m) => YAO.moments[m].subscribed)).toBe(true);
    // Chaque objection citée par un sprint existe.
    for (const sprint of Object.values(YAO.sprints)) {
      if (sprint.objectionId) expect(YAO.objections.map((o) => o.id)).toContain(sprint.objectionId);
    }
  });

  it("sait quel sprint s'ouvre, et s'il faut le payer", () => {
    const base = { sprints: YAO.sprints, firstSprintFree: true };
    expect(sprintToOpen(YAO.moments.c0, YAO.sprints)).toBe("s1");
    expect(sprintToOpen(YAO.moments.s1, YAO.sprints)).toBeNull();
    expect(sprintToOpen(YAO.moments.v1, YAO.sprints)).toBe("s2");
    expect(sprintToOpen(YAO.moments.v2, YAO.sprints)).toBe("s3");

    // Sprint 1 du premier projet : offert, rien à payer.
    expect(paymentMode({ ...base, snapshot: YAO.moments.c0, sprintId: "s1" })).toBeNull();
    // Sur un autre projet, le sprint 1 se paie.
    expect(paymentMode({ ...base, firstSprintFree: false, snapshot: YAO.moments.c0, sprintId: "s1" })).toBe("open");
    // Au verdict, on paie le sprint suivant, et seulement lui.
    expect(paymentMode({ ...base, snapshot: YAO.moments.v1, sprintId: "s2" })).toBe("open");
    expect(paymentMode({ ...base, snapshot: YAO.moments.v1, sprintId: "s3" })).toBeNull();
    // Jamais en cours de sprint.
    expect(paymentMode({ ...base, snapshot: YAO.moments.s2, sprintId: "s3" })).toBeNull();
    // Déjà soumis : rien à refaire, sauf une capture refusée à renvoyer.
    expect(paymentMode({ ...base, snapshot: YAO.moments.s2, sprintId: "s2", existing: "pending" })).toBeNull();
    expect(paymentMode({ ...base, snapshot: YAO.moments.s2, sprintId: "s2", existing: "validated" })).toBeNull();
    expect(paymentMode({ ...base, snapshot: YAO.moments.s2, sprintId: "s2", existing: "refused" })).toBe("resend");
  });
});
