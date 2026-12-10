import {useEffect, useState} from "react";
import { Link } from "react-router-dom";

import
{
    getExercises,
    getStatistics,
    getExerciseStatistics,
    type Exercise,
    type Statistics,
    type ExerciseStatistics,
} from "../services/api";

import {
    Dumbbell,
    Activity,
    Trophy,
    Plus
} from "lucide-react";

import ProgressChart from "./ProgressChart";
import StatCard from "./dashboard/StatCard";

function Dashboard() {
    const [statistics, setStatistics] = useState<Statistics | null>(null);
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);
    const [exerciseStatistics, setExerciseStatistics] = useState<ExerciseStatistics | null>(null);

    const [loading, setLoading] = useState(true);
    const [exerciseLoading, setExerciseLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exerciseError, setExerciseError] = useState<string | null>(null);

    const selectedExercise  = exercises.find(exercise => exercise.id === selectedExerciseId);

    // Loads general dashboard data
    useEffect(() => {
        let cancelled = false;
        async function loadDashboard() {
            try {
                const [statisticsData, exercisesData] = await Promise.all([
                    getStatistics(),
                    getExercises()
                ]);

                if (cancelled) return;

                setStatistics(statisticsData);
                setExercises(exercisesData);

                if (exercisesData.length > 0) 
                    {
                        setSelectedExerciseId(current =>
                            current !== null && exercisesData.some(exercise => exercise.id === current)
                            ? current : exercisesData[0]?.id ?? null
                        );
                    }
            }
            catch {
                if (!cancelled) {
                    setError("Failed to load dashboard");
                }
            }
            finally {
                if (!cancelled) 
                    {
                        setLoading(false);
                    }
            }
        }
        loadDashboard();
        return () => 
            {
                cancelled = true;
            };
    }, []);

    useEffect(() => 
        {
            if (selectedExerciseId === null) 
                {
                    setExerciseStatistics(null);
                    return;
                }

                const exerciseId = selectedExerciseId;
            
                let cancelled = false;
                async function loadExerciseStatistics() 
                {
                    try
                    {
                        setExerciseLoading(true);
                        setExerciseError(null);

                        const data = await getExerciseStatistics(exerciseId);

                        if (!cancelled) 
                            {
                                setExerciseStatistics(data);
                            }
                    } catch {
                        if (!cancelled) 
                            {
                                setExerciseError("Failed to load exercise statistics");
                            }
                    } finally {
                        if (!cancelled)
                            {
                                setExerciseLoading(false);
                            }
                    }
                }
                loadExerciseStatistics();

                return () => 
                    {
                        cancelled = true;
                    };
        }, [selectedExerciseId]);

    if (loading) {
        return <p>Loading dashboard...</p>
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!statistics) {
        return <p>No statistics available.</p>;
    }

    return (
        <div className="dashboard-page">

             {/*Dashboard heading */}

             <div className="dashboard-header">

                <div>

                    <p className="eyebrow">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p className="dashboard-subtitle">Track your strength, training volume and performance</p>

                </div>

                <Link to="/log-workout" className="primary-action">
                    <Plus size={18}/>
                    Log Workout
                </Link>

             </div>

             {/*Stats card*/}

             <div className="stats-grid">

                <StatCard
                    title="Total Workouts"
                    value={statistics.totalWorkouts.toLocaleString()}
                    description="Training sessions recorded"
                    icon={Dumbbell}
                />

                <StatCard
                    title="Total Volume"
                    value={`${statistics.totalVolume.toLocaleString(
                        "en-gb", {minimumFractionDigits: 2, maximumFractionDigits: 2}
                    )} kg`}
                    description="Combined volume lifted"
                    icon={Activity}
                />

                <StatCard
                    title="Exercises Tracked"
                    value={statistics.personalRecords.length.toString()}
                    description="Exercises with recorded sets"
                    icon={Trophy}
                />

             </div>

             {/*Main dashboard elements */}

             <div className="dashboard-content-grid">

                {/*Progress Charts*/}

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <div>

                            <p className="eyebrow">PERFORMANCE</p>
                            <h2>Strength Progression</h2>
                            <p>Track your estimated one-rep max over time</p>

                        </div>

                        <select
                            className="exercise-select"
                            value={selectedExerciseId ?? ""}
                            disabled={exercises.length === 0}
                            onChange={(event) => setSelectedExerciseId(Number(event.target.value))}
                        >
                            {exercises.map(exercise => (
                                <option key={exercise.id} value={exercise.id}>
                                    {exercise.name}
                                </option>
                            ))}
                        </select>

                    </div>

                    {exerciseLoading && (
                        <p className="loading-message">Updating progression...</p>
                    )}

                    {exerciseError && (
                        <p className="error-message">{exerciseError}</p>
                    )}

                    {exerciseStatistics && exerciseStatistics.progress.length > 0 && (
                        <div className="dashboard-chart">
                            <ProgressChart data={exerciseStatistics.progress} />
                        </div>
                    )}

                    {!exerciseLoading && !exerciseError && exerciseStatistics && exerciseStatistics.progress.length === 0 && (
                        <div className="empty-state">
                            <Activity size={32} />
                            <p>No progression data available yet</p>
                        </div>
                    )}

                    {!exerciseStatistics && !exerciseLoading && (
                        <div className="empty-state">
                            <p>Select an exercise to view progression</p>
                        </div>
                    )}

                </section>

                {/*Personal Records*/}

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <div>
                            <p className="eyebrow">ACHIEVEMENTS</p>
                            <h2>Personal Records</h2>
                            <p>Your best recorded sets</p>
                        </div>

                        <Trophy size={22} className="panel-icon"/>

                    </div>
                    
                    {statistics && statistics.personalRecords.length > 0 ? (
                        <div className="records-list">

                            {statistics.personalRecords.map((record, index) => (
                                <div className="record-item" key={record.exerciseId}>

                                    <div className="record-rank">
                                        {index + 1}
                                    </div>

                                    <div className="record-details">

                                        <strong className="record-name">{record.exerciseName}</strong>

                                        <span className="record-lift">
                                            {record.weight}{" "}
                                            {record.unit === "Kilograms" ? "kg" : "lb"}
                                            {" x "}
                                            {record.reps}
                                        </span>

                                    </div>

                                    <div className="record-estimated">
                                        <span>Estimated 1RM</span>
                                        <strong>{record.estimatedOneRepMax.toFixed(2)}</strong>
                                    </div>

                                </div>
                                ))}
                        </div>
                        ) : (
                            <div className="empty-state">
                                <p>No personal records available yet</p>
                            </div>
                        )}

                </section>
             </div>

        </div>
    )
 
}

export default Dashboard;