import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const PALETTE = ["#7c3aed", "#8b5cf6", "#a78bfa", "#c4b5fd", "#5b21b6", "#ddd6fe"];

export default function VehicleChart({ counts }) {
  if (!counts || Object.keys(counts).length === 0) {
    return <p className="text-slate-400 text-sm text-center py-8">No vehicle data</p>;
  }

  const labels = Object.keys(counts);
  const data = Object.values(counts);

  return (
    <Doughnut
      data={{
        labels,
        datasets: [{
          data,
          backgroundColor: PALETTE.slice(0, labels.length),
          borderWidth: 2,
          borderColor: "#ffffff",
        }],
      }}
      options={{
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#7d7992", padding: 14, font: { size: 12, weight: "600" } },
          },
          tooltip: {
            backgroundColor: "#ffffff",
            titleColor: "#171529",
            bodyColor: "#6f6b86",
            borderColor: "rgba(124, 58, 237, 0.12)",
            borderWidth: 1,
          },
        },
        cutout: "70%",
      }}
    />
  );
}
