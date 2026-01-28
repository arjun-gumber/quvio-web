export const crosshairPlugin = {
  id: "crosshairPlugin",
  afterDatasetsDraw(chart, args, options) {
    const { ctx, tooltip, chartArea } = chart;

    if (!tooltip || !tooltip.getActiveElements().length) return;

    const activePoint = tooltip.getActiveElements()[0];
    const { x, y } =
      chart.getDatasetMeta(activePoint.datasetIndex).data[
        activePoint.index
      ].tooltipPosition();

    ctx.save();
    ctx.beginPath();
    ctx.lineWidth = options.lineWidth || 1;
    ctx.strokeStyle = options.lineColor || "rgba(0,0,0,0.2)";

    // vertical line
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);

    // horizontal line
    ctx.moveTo(chartArea.left, y);
    ctx.lineTo(chartArea.right, y);

    ctx.stroke();
    ctx.restore();
  },
};
