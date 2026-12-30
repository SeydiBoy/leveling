import { computeMovingAverage7d, kgToUnit } from './personalize.js';

export function renderCalorieRingSVG({ consumed, burned, target }) {
  const available = Math.max(1, target + burned);
  const ratio = Math.min(1, Math.max(0, consumed / available));
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const isOver = consumed > available;
  const strokeColor = isOver ? 'var(--amber)' : 'var(--primary)';

  return `
    <svg viewBox="0 0 158 158" width="158" height="158" aria-hidden="true">
      <circle
        cx="79" cy="79" r="${radius}"
        fill="none"
        stroke="var(--surface-alt)"
        stroke-width="14"
      />
      <circle
        cx="79" cy="79" r="${radius}"
        fill="none"
        stroke="${strokeColor}"
        stroke-width="14"
        stroke-linecap="round"
        stroke-dasharray="${circumference.toFixed(2)}"
        stroke-dashoffset="${dashOffset.toFixed(2)}"
        transform="rotate(-90 79 79)"
      />
    </svg>
  `;
}

export function renderWeightChartSVG(entries, targetWeightKg, unit = 'kg') {
  if (!entries || entries.length === 0) {
    return '<div class="empty-state">Ajoute ton premier poids pour voir la courbe brute + moyenne mobile 7j.</div>';
  }
  const maSeries = computeMovingAverage7d(entries).slice(-21);
  const converted = maSeries.map((e) => ({
    date: e.date,
    weight: kgToUnit(e.weight, unit),
    ma7: kgToUnit(e.ma7, unit)
  }));
  const targetVal = targetWeightKg ? kgToUnit(targetWeightKg, unit) : null;

  const allVals = converted.flatMap((e) => [e.weight, e.ma7]);
  if (targetVal) allVals.push(targetVal);

  const minVal = Math.floor(Math.min(...allVals) - 1);
  const maxVal = Math.ceil(Math.max(...allVals) + 1);
  const span = Math.max(1, maxVal - minVal);

  const W = 560;
  const H = 205;
  const padL = 44;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xFor = (i) =>
    converted.length === 1 ? padL + plotW / 2 : padL + (i / (converted.length - 1)) * plotW;
  const yFor = (val) => padT + ((maxVal - val) / span) * plotH;

  const rawPoints = converted.map((e, i) => ({ x: xFor(i), y: yFor(e.weight), ...e }));
  const maPoints = converted.map((e, i) => ({ x: xFor(i), y: yFor(e.ma7), ...e }));

  const rawPath = rawPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const maPath = maPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    rawPoints.length > 1
      ? `${rawPath} L ${rawPoints[rawPoints.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${rawPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const targetY = targetVal !== null ? yFor(targetVal) : null;

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique de poids brut et moyenne mobile 7 jours">
      <defs>
        <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0"/>
        </linearGradient>
      </defs>

      <!-- Legend -->
      <circle cx="${padL + 6}" cy="10" r="3.5" fill="var(--primary)"/>
      <text x="${padL + 14}" y="13" font-size="10.5" fill="var(--text-muted)">Brut (${unit})</text>
      <line x1="${padL + 84}" y1="10" x2="${padL + 102}" y2="10" stroke="var(--water)" stroke-width="2.5"/>
      <text x="${padL + 108}" y="13" font-size="10.5" fill="var(--text-muted)">Moyenne mobile 7j</text>

      ${[0, 0.5, 1]
        .map((t) => {
          const val = (maxVal - t * span).toFixed(1);
          const y = (padT + t * plotH).toFixed(1);
          return `
            <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/>
            <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" fill="var(--text-muted)">${val}</text>
          `;
        })
        .join('')}

      ${
        targetY !== null
          ? `<line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="var(--sport)" stroke-width="1.5" stroke-dasharray="6 4"/>
             <text x="${W - padR}" y="${(targetY - 5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--sport)">Objectif ${targetVal} ${unit}</text>`
          : ''
      }

      ${areaPath ? `<path d="${areaPath}" fill="url(#weightAreaGrad)"/>` : ''}
      ${rawPoints.length > 1 ? `<path d="${rawPath}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-opacity="0.65"/>` : ''}
      ${maPoints.length > 1 ? `<path d="${maPath}" fill="none" stroke="var(--water)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}

      ${rawPoints
        .map((p, i) => {
          const showLabel = converted.length <= 7 || i === 0 || i === converted.length - 1 || i % 3 === 0;
          const shortDate = p.date.slice(5).split('-').reverse().join('/');
          return `
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--surface)" stroke="var(--primary)" stroke-width="2">
              <title>${shortDate} — Brut: ${p.weight} ${unit} | Moy. 7j: ${p.ma7} ${unit}</title>
            </circle>
            ${
              showLabel
                ? `<text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${shortDate}</text>`
                : ''
            }
          `;
        })
        .join('')}
    </svg>
  `;
}

export function renderWeeklyCaloriesSVG(daysData, target) {
  const W = 560;
  const H = 185;
  const padL = 44;
  const padR = 14;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxKcal = Math.max(target * 1.25, ...daysData.map((d) => d.consumed), 2000);
  const barSlot = plotW / daysData.length;
  const barW = Math.min(38, barSlot * 0.56);
  const targetY = padT + (1 - target / maxKcal) * plotH;

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Calories des 7 derniers jours">
      ${[0, 0.5, 1]
        .map((t) => {
          const val = Math.round(maxKcal * (1 - t));
          const y = (padT + t * plotH).toFixed(1);
          return `
            <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/>
            <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="10.5" fill="var(--text-muted)">${val}</text>
          `;
        })
        .join('')}

      <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="var(--primary)" stroke-width="1.5" stroke-dasharray="5 4"/>

      ${daysData
        .map((d, i) => {
          const h = Math.max(2, (d.consumed / maxKcal) * plotH);
          const x = padL + i * barSlot + (barSlot - barW) / 2;
          const y = padT + plotH - h;
          const fill = d.consumed === 0 ? 'var(--border)' : d.consumed <= target * 1.05 ? 'var(--primary)' : 'var(--amber)';
          return `
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${fill}">
              <title>${d.label} : ${d.consumed} kcal consommées, ${d.sportMin} min de sport</title>
            </rect>
            ${
              d.sportMin > 0
                ? `<circle cx="${(x + barW / 2).toFixed(1)}" cy="${padT - 6}" r="4" fill="var(--sport)"><title>${d.sportMin} min de sport</title></circle>`
                : ''
            }
            <text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${d.label}</text>
          `;
        })
        .join('')}
    </svg>
  `;
}

export function renderMuscleVolumeChartSVG(muscleData, unit = 'kg') {
  const maxSets = Math.max(4, ...muscleData.map((m) => m.sets));
  const rowH = 30;
  const W = 540;
  const H = muscleData.length * rowH + 16;
  const labelW = 136;
  const barMaxW = W - labelW - 110;

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Volume d'entraînement hebdomadaire par groupe musculaire">
      ${muscleData
        .map((m, idx) => {
          const y = idx * rowH + 10;
          const w = m.sets > 0 ? Math.max(10, (m.sets / maxSets) * barMaxW) : 4;
          const volDisplay = m.volumeKg > 0 ? ` • ${kgToUnit(m.volumeKg, unit)} ${unit}` : '';
          return `
            <text x="${labelW - 10}" y="${y + 14}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--text)">${m.group}</text>
            <rect x="${labelW}" y="${y + 2}" width="${barMaxW}" height="16" rx="6" fill="var(--surface-alt)"/>
            <rect x="${labelW}" y="${y + 2}" width="${w.toFixed(1)}" height="16" rx="6" fill="${m.sets > 0 ? 'var(--sport)' : 'var(--border)'}"/>
            <text x="${labelW + barMaxW + 8}" y="${y + 14}" font-size="11" fill="var(--text-muted)">${m.sets} sér.${volDisplay}</text>
          `;
        })
        .join('')}
    </svg>
  `;
}
