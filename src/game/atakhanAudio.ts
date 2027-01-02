// Selected non-musical game cues from CommunityDragon's NPC_Map11_Atakhan
// English VO and SFX banks. Local Ogg/AAC sibling files, not remote playback.
export const ATAKHAN_VOICE_COUNTS={intro:1,aggro:3,basic:2,cast:3,death:2,kill:2} as const;
export const ATAKHAN_SFX_COUNTS={aggro:1,claw:2,hit:2,energy_cast:2,energy_shot:2,ring_cast:1,ring_hit:2,growl:1,roar:1} as const;
export type AtakhanVoiceCue=keyof typeof ATAKHAN_VOICE_COUNTS;
export type AtakhanSfxCue=keyof typeof ATAKHAN_SFX_COUNTS;
export const atakhanAudioUrl=(channel:'voice'|'sfx',cue:string,variant:number)=>
 '/assets/audio/atakhan/'+(channel==='voice'?'vo':'sfx')+'_'+cue+'_'+(variant+1)+'.ogg';
export function atakhanAudioPreload(channel:'voice'|'sfx'){
 const counts=channel==='voice'?ATAKHAN_VOICE_COUNTS:ATAKHAN_SFX_COUNTS;
 return Object.entries(counts).flatMap(([cue,count])=>Array.from({length:count},(_,i)=>atakhanAudioUrl(channel,cue,i)));
}
