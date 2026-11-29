// Toy / vehicle payload shapes: Balloon, Ram, Winch, Thrust (V6 playful
// contraptions). Drawn in the payload's local frame, r = radius in px.
export function drawToyPayload(ctx, p, r) {
  ctx.fillStyle = p.color;
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  switch (p.kind) {
    case 'balloon':
      ctx.beginPath(); ctx.arc(0, -r * 0.3, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.6, r * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.3); ctx.lineTo(-r * 0.4, r * 0.9);
      ctx.moveTo(r * 0.6, r * 0.3); ctx.lineTo(r * 0.4, r * 0.9); ctx.stroke();
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(-r * 0.45, r * 0.85, r * 0.9, r * 0.5);
      break;
    case 'ram':
      ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2);
      ctx.strokeRect(-r, -r * 0.6, r * 2, r * 1.2);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.moveTo(r, -r * 0.6); ctx.lineTo(r + r * 0.7, 0); ctx.lineTo(r, r * 0.6); ctx.closePath(); ctx.fill();
      break;
    case 'winch':
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1a1408';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, r * 0.4); ctx.lineTo(0, r * 1.4); ctx.stroke();
      ctx.fillStyle = '#7c8b9e';
      ctx.fillRect(-r * 0.25, r * 1.3, r * 0.5, r * 0.35);
      break;
    case 'thrust':
      ctx.fillRect(-r, -r * 0.5, r * 2, r * 0.9);
      ctx.strokeRect(-r, -r * 0.5, r * 2, r * 0.9);
      ctx.fillStyle = '#ffd23e';
      ctx.fillRect(-r * 0.5, -r, r * 0.9, r * 0.55);
      ctx.fillStyle = '#2a2e36';
      ctx.beginPath(); ctx.arc(-r * 0.55, r * 0.7, r * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.55, r * 0.7, r * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath(); ctx.moveTo(-r * 1.1, -r * 0.3); ctx.lineTo(-r * 2.2, 0); ctx.lineTo(-r * 1.1, r * 0.3); ctx.closePath(); ctx.fill();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
  }
}
