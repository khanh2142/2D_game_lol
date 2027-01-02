#!/usr/bin/env python3
"""Split an already provided local audio file. Never retrieves audio from a URL."""
import argparse, json, pathlib, subprocess

bounds = [0,183,364,539,701,870,1050,1237]
parser=argparse.ArgumentParser()
parser.add_argument("input",type=pathlib.Path,help="Authorized user-provided audio file on this computer")
parser.add_argument("--output",type=pathlib.Path,default=pathlib.Path("public/assets/audio/music"))
args=parser.parse_args()
if not args.input.is_file():
    parser.error("Provide the local audio file; this script does not download music.")
probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(args.input)]))
if not any(s.get("codec_type")=="audio" for s in probe["streams"]):
    parser.error("Source has no audio stream.")
if float(probe["format"]["duration"])<bounds[-1]-.03:
    parser.error("Source is shorter than the requested 20:37 sequence.")
args.output.mkdir(parents=True,exist_ok=True)
for i,(start,end) in enumerate(zip(bounds,bounds[1:]),1):
    duration=end-start
    common=["ffmpeg","-nostdin","-v","error","-y","-ss",str(start),"-i",str(args.input),"-t",str(duration),
            "-vn","-map_metadata","-1","-ar","44100","-ac","2",
            "-af",f"afade=t=in:st=0:d=0.04,afade=t=out:st={duration-.04}:d=0.04"]
    for ext,codec in [("ogg",["-c:a","libvorbis","-q:a","1"]),("m4a",["-c:a","aac","-b:a","80k","-movflags","+faststart"])]:
        out=args.output/f"swift-strike-{i}.{ext}"
        subprocess.run(common+codec+[str(out)],check=True)
        print(f"{out}: {duration}s, {out.stat().st_size} bytes")
