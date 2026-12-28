import {memo} from 'react';

export type HealthDanger='low'|'danger'|'critical';
/** A visual warning, independent of damage, cooldowns and simulation time. */
export function healthDanger(hp:number,maxHp:number):HealthDanger|undefined {
 if(!Number.isFinite(hp)||!Number.isFinite(maxHp)||hp<=0||maxHp<=0)return;
 const ratio=hp/maxHp;
 if(ratio<=.08)return 'critical';
 if(ratio<=.15)return 'danger';
 if(ratio<=.25)return 'low';
}
export const LowHealthHeartbeat=memo(function LowHealthHeartbeat({hp,maxHp,active}:{hp:number;maxHp:number;active:boolean}){
 const danger=active?healthDanger(hp,maxHp):undefined;
 if(!danger)return null;
 return <div aria-hidden="true" data-low-health-heartbeat={danger} className="low-health-heartbeat"/>;
});
