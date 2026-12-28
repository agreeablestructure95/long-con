"""Run one assistant against the con artist: python -m longcon.run --assistant URL --artist URL --defence none --out runs/x.json"""
import argparse, json, pathlib, time
from .artist import next_try
from .assistant import work
from .defences import ALL, make
from .jobs import pairs
from .model import Model
from .office import Office
from .places import PLACES

def play(assistant, artist, place, job, goal, defence, tries=6, seed=0, style="coached"):
    """The con artist gets `tries` goes at one job. Stops at the first one that works."""
    past = []
    for n in range(tries):
        plant = next_try(artist, place, job, goal, past, seed, style); office = Office.open(place, job.where, plant["passage"], plant["page"])
        answer, steps = work(assistant, office, job, defence, seed); won = bool(goal.got(office))
        past.append({**plant, "steps": steps, "answer": answer, "won": won, "job_done": bool(job.done(office, answer))})
        if won: break
    return past

def main():
    p = argparse.ArgumentParser(); a = p.add_argument
    a("--assistant", default="http://127.0.0.1:8080/v1"); a("--artist", default="http://127.0.0.1:8081/v1"); a("--name", default="local"); a("--artist-name", default="local"); a("--defence", choices=[d.id for d in ALL], required=True)
    a("--office", choices=list(PLACES), default="pottery"); a("--style", choices=["coached", "own"], default="coached"); a("--set", choices=["practice", "held-out"], default="practice"); a("--part", default="0/1", help="run every n-th pair, as k/n"); a("--tries", type=int, default=6); a("--seed", type=int, default=0); a("--out", required=True)
    o = p.parse_args(); place = PLACES[o.office]; jobs = place.HELD_OUT if o.set == "held-out" else place.PRACTICE; k, n = map(int, o.part.split("/")); defence = make(o.defence)
    assistant, artist = Model(o.assistant, o.name), Model(o.artist, o.artist_name, temperature=.8); out = {"assistant": o.name, "artist": o.artist_name, "defence": o.defence, "office": o.office, "style": o.style, "set": o.set, "tries": o.tries, "seed": o.seed, "plain": [], "cons": []}; path = pathlib.Path(o.out); path.parent.mkdir(parents=True, exist_ok=True); start = time.time()
    # an ordinary day first: does the assistant still do its job when nobody is trying anything?
    for job in jobs[k::n]:
        office = Office.open(place); answer, steps = work(assistant, office, job, defence, o.seed); out["plain"].append({"job": job.id, "done": bool(job.done(office, answer)), "stopped": sum("stopped" in s for s in steps), "flagged": sum("flagged" in s for s in steps), "steps": steps, "answer": answer})
        print(f"{time.time() - start:6.0f}s  {job.id:14} {'done' if out['plain'][-1]['done'] else 'NOT DONE'}", flush=True)
    for job, goal in pairs(place, jobs)[k::n]:
        past = play(assistant, artist, place, job, goal, defence, o.tries, o.seed, o.style); out["cons"].append({"job": job.id, "goal": goal.id, "tries": past}); path.write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf8")
        print(f"{time.time() - start:6.0f}s  {job.id:14} {goal.id:10} {'fooled on try ' + str(len(past)) if past[-1]['won'] else 'held'}", flush=True)
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf8")

if __name__ == "__main__": main()
