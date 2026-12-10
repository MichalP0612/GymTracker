import { useEffect, useState } from 'react';

import AddWorkoutForm from '../components/AddWorkoutForm';

import {
    getExercises,
    type Exercise
} from "../services/api";

import { useNavigate } from 'react-router-dom';

function LogWorkoutPage() 
{
    const [exercise, setExercise] = useState<Exercise[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const nav = useNavigate();

    useEffect(() => {

        let cancelled = false;

        async function loadExercises() {

            try {
                const data = await getExercises();

                if (!cancelled) {
                    setExercise(data);;
                }
            } catch {
                if (!cancelled) {
                    setError("Failed to load exercises");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadExercises();
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section>

            <div className="page-heading">
                <p className="eyebrow">TRAINING</p>
                <h1>Log Workout</h1>
                <p>Record your training session and track your progress</p>
            </div>

            {loading && <p>Loading exercises...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (
                <AddWorkoutForm exercises={exercise}
                    onExerciseCreated={(newExercise) => {setExercise(current => [...current, newExercise]);}}
                    onWorkoutCreated={() => {nav("/");}}
                />
            )}
        </section>
    );
}

export default LogWorkoutPage;