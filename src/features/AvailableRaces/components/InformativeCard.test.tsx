import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

import InformativeCard from "./InformativeCard";
import { Combination, Race } from "../../../types/entities";

const combination = {
  id: 5,
  categoryVersion: {
    category: { denomination: "Categoría Test" },
    simulator: { name: "Simulador Test" },
  },
  circuitVersion: { circuit: { denomination: "Circuito Test" } },
} as unknown as Combination;

// Con countdown no nulo no se renderiza el Spinner lazy.
const countdown = { days: 1, hours: 2, minutes: 3, seconds: 4 };

const raceWithCount = {
  id: 7,
  raceDateTime: new Date(Date.now() + 86_400_000).toISOString(),
  registrationDeadline: new Date(Date.now() + 3_600_000).toISOString(),
  registeredCount: 5,
} as unknown as Race;

describe("InformativeCard", () => {
  afterEach(() => {
    cleanup();
  });

  it("muestra la cantidad de inscriptos a partir de registeredCount sin raceUsers", () => {
    render(
      <InformativeCard
        selectedCombination={combination}
        nextRace={raceWithCount}
        countdown={countdown}
      />,
    );

    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("muestra 0 inscriptos cuando registeredCount no viene", () => {
    const raceWithoutCount = {
      ...raceWithCount,
      registeredCount: undefined,
    } as unknown as Race;

    render(
      <InformativeCard
        selectedCombination={combination}
        nextRace={raceWithoutCount}
        countdown={countdown}
      />,
    );

    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
