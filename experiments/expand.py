"""Turn plan.json into one job per assistant, defence and slice of the pairs."""
import json, pathlib
here = pathlib.Path(__file__).parent; models = json.loads((here / "models.json").read_text()); plan = json.loads((here / "plan.json").read_text())
rows = [{"assistant": a, "assistant_file": models[a], "artist": plan["artist"], "artist_file": models[plan["artist"]], "defence": d, "part": f"{k}/{plan['parts']}", "file": f"{a}.{d}.{k}"} for a in plan["assistants"] for d in plan["defences"] for k in range(plan["parts"])]
if plan.get("only"): rows = [r for r in rows if r["file"] in plan["only"]]      # to repeat slices that crashed
for k, v in {"plan": json.dumps(rows), "set": plan["set"], "tries": plan["tries"], "id": plan["id"], "office": plan.get("office", "pottery"), "style": plan.get("style", "coached")}.items(): print(f"{k}={v}")
