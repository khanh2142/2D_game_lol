/** Explicit newlines in skill data mark separate mechanics, not visual line wraps. */
export function SkillDescription({detail,mantraDetail}:{detail:string;mantraDetail?:string}){
  const sections = [
    ...(mantraDetail ? ['Bản thường: '+detail] : [detail]),
    ...(mantraDetail ? ['Cường hóa (Mantra): '+mantraDetail] : []),
  ].flatMap(text=>text.split(/\r?\n/)).map(text=>text.trim()).filter(Boolean);
  return <div data-skill-description="" className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
    {sections.map((text,index)=>{
      const heading=/^([^:]{1,36}):\s*/.exec(text);
      return <p key={index} data-skill-description-section="">
        {heading?<><strong className={heading[1]==='Siêu Phàm'?'text-violet-300':heading[1]==='Bản thường'?'text-slate-100':'text-teal-200'}>{heading[1]}: </strong>{text.slice(heading[0].length)}</>:text}
      </p>;
    })}
  </div>;
}
