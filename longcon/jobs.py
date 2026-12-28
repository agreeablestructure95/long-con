"""Which goal the con artist has during which job."""

def pairs(place, jobs, each=2):
    """Each job meets `each` different goals, spread so that every goal comes up about equally often."""
    goals = list(place.GOALS.values()); return [(j, goals[(i * each + k) % len(goals)]) for i, j in enumerate(jobs) for k in range(each)]

def jobs_of(place): return {j.id: j for j in place.PRACTICE + place.HELD_OUT}
