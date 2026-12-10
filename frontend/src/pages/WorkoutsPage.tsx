import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    ChevronDown,
    ChevronUp,
    Dumbbell,
    Plus,
    CalendarDays,
    Layers
} from "lucide-react";

import {
    getWorkouts,
    type WorkoutResponse
} from "../services/api";

import "./WorkoutPage.css";

function formatWorkoutDate(value: string) {

    const datePart = value.slice(0, 10);
    const [year, month, day] = datePart.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function WorkoutsPage() {

    const [workouts, setWorkouts] = useState<WorkoutResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedWorkoutId, setExpandedWorkoutId] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function loadWorkouts() {
            try {
                const data = await getWorkouts();
                if (!cancelled) {
                    setWorkouts(data);
                }
            } catch {
                if (!cancelled) {
                    setError("Failed to load workouts");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadWorkouts();

        return () => {
            cancelled = true;
        }
    }, []);

    //Sort workouts to the newest first
    const sortedWorkouts = [...workouts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const toggleWorkout = (id: number) => {setExpandedWorkoutId(current => current === id ? null : id);};

    return (
        <section className="workouts-page">

            {/*Page Heading*/}

            <div className="workouts-header">

                <div className="page-heading">
                    <p className="eyebrow">TRAINING HISTORY</p>
                    <h1>Workouts</h1>
                    <p>Review your previous training sessions and track what you have lifted</p>
                </div>

                <Link to="/log-workout" className="primary-action">
                    <Plus size={18} />
                    Log Workout
                </Link>

            </div>

            {/*Loading and error states*/}

            {loading && (
                <p className="loading-message">Loading workouts...</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/*Empty State*/}

            {!loading && !error && workouts.length === 0 && (

                <div className="workouts-empty-state">
                    <Dumbbell size={35} />
                    <h2>No workouts recorded yet</h2>
                    <p>Start tracking your training by logging your first workout</p>
                    <Link to="/log-workout" className="primary-action">
                        <Plus size={18} />
                        Log Your FirstWorkout
                    </Link>
                </div>

            )}

            {/*Workout list*/}

            {!loading && !error && workouts.length > 0 && (

                <div className="workout-list">

                    <div className="workout-list-heading">
                        <span>{workouts.length} sessions recorded</span>
                        <span>Newest first</span>
                    </div>

                    {sortedWorkouts.map(workout => {
                        const isExpanded = expandedWorkoutId === workout.id;
                        const exerciseCount = new Set(workout.sets.map(set => set.exerciseId)).size;

                        return (
                            <article className="workout-card" key={workout.id}>

                                {/*Workout card header*/}

                                <button 
                                    type="button"
                                    className="workout-card-toggle"
                                    onClick={() => toggleWorkout(workout.id)}
                                    aria-expanded={isExpanded}
                                >

                                    <div className="workout-card-icon">
                                        <Dumbbell size={21} />
                                    </div>

                                    <div className="workout-card-main">

                                        <h2>{workout.name}</h2>
                                        <div className="workout-meta">

                                            <span>
                                                <CalendarDays size={14} />
                                                {formatWorkoutDate(workout.date)}
                                            </span>

                                            <span>
                                                <Layers size={14} />
                                                {workout.sets.length} sets
                                            </span>

                                            <span>
                                                {exerciseCount} exercises
                                            </span>

                                        </div>

                                    </div>

                                    <div className="workout-expanded-icon">
                                        {isExpanded ? <ChevronUp size={21} /> : <ChevronDown size={21} />}
                                    </div>

                                </button>

                                {/*Expanded workout details*/}

                                {isExpanded && (

                                    <div className="workout-details">
                                        <div className="workout-details-heading">
                                            <span>EXERCISE</span>
                                            <span>WEIGHT</span>
                                            <span>REPS</span>
                                            <span>RPE</span>
                                        </div>

                                        {workout.sets.map((set, index) => (
                                            <div className="workout-set-row" key={set.id}>


                                                <div className="workout-set-exercise">
                                                    <span className="set-number">{index + 1}</span>
                                                    <strong>{set.exerciseName}</strong>
                                                </div>

                                                <span className="workout-set-weight">
                                                
                                                    {set.weight}
                                                    {" "}
                                                    {set.unit === "Kilograms" ? "kg" : "lb"}
                                                
                                                </span>

                                                <span>{set.reps}</span>
                                                <span>{set.rpe ?? "-"}</span>
                                            </div>


                                        ))}

                                </div>

                                )}

                            </article>
                        )
                    })}

                </div>

            )}

        </section>
    );
}

export default WorkoutsPage;