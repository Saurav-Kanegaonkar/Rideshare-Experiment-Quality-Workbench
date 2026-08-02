const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const out = (...p) => path.join(root, ...p);
const write = (p, s) => fs.writeFileSync(p, s);
const csv = (name, headers, rows) => write(out('data', name), [headers.join(','), ...rows.map(r => r.join(','))].join('\n')+'\n');
const n = v => Math.round(v * 100) / 100;
const cities = [['San Francisco',0.91,1.02],['Oakland',0.86,0.97],['San Jose',0.89,1.00],['Berkeley',0.88,0.95]];
const trips=[], experiments=[], quality=[]; let id=1;
for (let d=1; d<=40; d++) for (let i=0; i<45; i++) {
  const [city, base, supply] = cities[(d+i)%4]; const treatment=(i+d)%2?'treatment':'control';
  const peak=i%5===0; const completed=((i*7+d*3)%100)/100 < base+(treatment==='treatment'?0.018:0)-(peak?0.035:0);
  const cancelled=!completed && (i+d)%4!==0; const duration= n(10+(i%17)*.7+(peak?3:0)); const fare=n(8+duration*1.45+(i%6));
  const trip=`T${String(id++).padStart(5,'0')}`; trips.push([trip,`2026-06-${String(d<=30?d:d-30).padStart(2,'0')}`,city,treatment,peak?'peak':'off_peak',completed?'completed':cancelled?'rider_cancelled':'unfulfilled',duration,fare]);
  if ((i+d)%13===0) quality.push([`Q${quality.length+1}`,trip,'duplicate_trip_id','high','removed before KPI aggregation']);
  if ((i+d)%19===0) quality.push([`Q${quality.length+1}`,trip,'missing_driver_acceptance','medium','excluded from supply utilization']);
}
for (const [city,base,supply] of cities) for (const variant of ['control','treatment']) {
 const rows=trips.filter(r=>r[2]===city&&r[3]===variant); const comp=rows.filter(r=>r[5]==='completed').length; const cancel=rows.filter(r=>r[5]==='rider_cancelled').length;
 experiments.push([city,variant,rows.length,comp,n(comp/rows.length*100),n(cancel/rows.length*100),n(supply+(variant==='treatment'?.012:0))]);
}
csv('trip_events.csv',['trip_id','service_date','city','variant','daypart','trip_outcome','duration_minutes','gross_fare_usd'],trips);
csv('experiment_daily_metrics.csv',['city','variant','requests','completed_rides','completion_rate_pct','cancellation_rate_pct','driver_utilization_index'],experiments);
csv('data_quality_exceptions.csv',['exception_id','trip_id','check_name','severity','disposition'],quality);
const rate = (variant) => {const r=trips.filter(x=>x[3]===variant);return r.filter(x=>x[5]==='completed').length/r.length*100}; const cRate = (variant) => {const r=trips.filter(x=>x[3]===variant);return r.filter(x=>x[5]==='rider_cancelled').length/r.length*100};
const control=rate('control'), treatment=rate('treatment'), lift=n(treatment-control), cancelDelta=n(cRate('treatment')-cRate('control'));
write(out('analysis','outputs','kpi_summary.csv'),`metric,control,treatment,delta\nCompletion rate,${n(control)},${n(treatment)},${lift}\nCancellation rate,${n(cRate('control'))},${n(cRate('treatment'))},${cancelDelta}\nData-quality exceptions,${quality.length},${quality.length},0\n`);
const bars=(vals, labels, color)=>vals.map((v,i)=>`<rect x="${100+i*170}" y="${280-v*2.4}" width="80" height="${v*2.4}" fill="${color[i]}"/><text x="${105+i*170}" y="305" font-size="13">${labels[i]}</text><text x="${105+i*170}" y="${270-v*2.4}" font-size="13">${v}%</text>`).join('');
write(out('docs','images','experiment_completion.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="650" height="340"><rect width="100%" height="100%" fill="#f8fafc"/><text x="35" y="42" font-size="23" font-family="Arial" fill="#0f172a">Experiment completion rate</text><line x1="70" y1="285" x2="620" y2="285" stroke="#64748b"/>${bars([n(control),n(treatment)],['Control','Treatment'],['#64748b','#0f766e'])}<text x="35" y="330" font-size="13" font-family="Arial" fill="#475569">Synthetic requests; treatment lift: ${lift} percentage points</text></svg>`);
const cityRows=cities.map(([city])=>{const r=trips.filter(x=>x[2]===city), x=r.filter(a=>a[5]==='completed').length/r.length*100;return [city,n(x)]});
write(out('docs','images','city_completion.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="650" height="340"><rect width="100%" height="100%" fill="#f8fafc"/><text x="35" y="42" font-size="23" font-family="Arial" fill="#0f172a">Completion rate by city</text><line x1="70" y1="285" x2="620" y2="285" stroke="#64748b"/>${bars(cityRows.map(x=>x[1]),cityRows.map(x=>x[0]),['#0f766e','#0f766e','#0f766e','#0f766e'])}<text x="35" y="330" font-size="13" font-family="Arial" fill="#475569">San Francisco outperforms Oakland by ${n(cityRows[0][1]-cityRows[1][1])} percentage points</text></svg>`);
write(out('analysis','outputs','analysis_run.json'),JSON.stringify({generated_at:new Date().toISOString(),trip_rows:trips.length,quality_rows:quality.length,completion_lift_pp:lift,cancellation_delta_pp:cancelDelta},null,2)+'\n');
console.log(`Generated ${trips.length} trip events, ${experiments.length} experiment rows, and ${quality.length} quality exceptions.`);
