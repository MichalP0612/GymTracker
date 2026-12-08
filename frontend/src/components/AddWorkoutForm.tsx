import { useState } from "react";
import type {SubmitEvent} from "react";

import
{
    createExercise,
    createWorkout,
    type Exercise,
    type WeightUnit
} from "../services/api";

interface AddWorkoutFormProps
{
    exercises: Exercise[];
    onExerciseCreated: (exercise: Exercise) => void;
    onWorkoutCreated: () => void;
}

interface WorkoutSetForm
{
    id: string;
    exerciseId: string;
    weight: string;
    unit: WeightUnit;
    reps: string;
    rpe: string;
}

const createEmptySet = (): WorkoutSetForm => ({
    id: crypto.randomUUID(),
    exerciseId: "",
    weight: "",
    unit: "Kilograms",
    reps: "",
    rpe: ""
});

function AddWorkoutForm({
    exercises,
    onExerciseCreated,
    onWorkoutCreated
}: AddWorkoutFormProps)
{
    const [workoutName, setWorkoutName] = useState("");

    const [workoutDate, setWorkoutDate] = useState(() => {
        const today = new Date();
        
        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-")
    });

    const [sets, setSets] = useState<WorkoutSetForm[]>([createEmptySet()]);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const [success, setSuccess] = useState<string | null>(null);

    const [showNewExercise, setShowNewExercise] = useState(false);

    const [activeSetId, setActiveSetId] = useState<string | null>(null);

    const [newExerciseName, setNewExerciseName] = useState("");

    const [newMuscleGroup, setNewMuscleGroup] = useState("");

    const [exerciseLoading, setExerciseLoading] = useState(false);

    const [exerciseError, setExerciseError] = useState<string | null>(null);

    //Update just one set
    const updateSet = (id: string, changes: Partial<WorkoutSetForm>) => {
        setSets(current => current.map(set => set.id === id ? {...set, ...changes} : set));
    };

    //Add a new set
    const addSet = () =>{
        const lastUnit = sets[sets.length - 1]?.unit ?? "Kilograms";
        setSets(current => [...current, {...createEmptySet(), unit: lastUnit}]);
    }

    //Remove a set
    const removeSet = (id: string) => {
        setSets(current => current.filter(set => set.id !== id));

        if (activeSetId === id) {
            setShowNewExercise(false);
            setActiveSetId(null);
        }
    };

    //Handle exercise selection
    const handleExerciseChange = (id: string, value: string) => {
        if (value === "new"){
            updateSet(id, { exerciseId: "" });
            setActiveSetId(id);
            setShowNewExercise(true);
            setNewExerciseName("");
            setNewMuscleGroup("");
            setExerciseError(null);

            return;
        }

        updateSet(id, { exerciseId: value });
    };

    //Create a new exercise
    const handleCreateExercise = async () => {
        if (!newExerciseName.trim() || !newMuscleGroup.trim()) {
            setExerciseError("Please provide both exercise name and muscle group.");
            return;
        }

        if (activeSetId === null) {
            return;
        }

        try {
            setExerciseLoading(true);
            setExerciseError(null);

            const newExercise = await createExercise({
                name: newExerciseName.trim(),
                muscleGroup: newMuscleGroup.trim()
            })

            //Update the exercise list in the dashboard
            onExerciseCreated(newExercise);

            //Select the new exercise in the active set
            updateSet(activeSetId, { exerciseId: String(newExercise.id) });

            setShowNewExercise(false);
            setActiveSetId(null);
            setNewExerciseName("");
            setNewMuscleGroup("");
        } catch (err) {
            setExerciseError(err instanceof Error ? err.message : "Failed to create exercise");
        } finally {
            setExerciseLoading(false);
        }
    }

    //Submit the workout form
    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setSuccess(null);

        if (sets.length === 0){
            setError("Please add at least one set.");
            return;
        }

        if (sets.some(set => !set.exerciseId)){
            setError("Please select an exercise for all sets.");
            return;
        }

        try {
            setLoading(true);
            const workout = {
                name: workoutName.trim(),
                date: workoutDate,

                sets: sets.map(set => ({
                    exerciseId: Number(set.exerciseId),
                    weight: Number(set.weight),
                    unit: set.unit,
                    reps: Number(set.reps),
                    rpe: set.rpe === "" ? null : Number(set.rpe)
                }))
            };

            await createWorkout(workout);
            setSuccess("Workout created successfully.");
            setWorkoutName("");
            setSets([createEmptySet()]);

            //Refresh dashboard stats
            onWorkoutCreated();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save workout");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Add Workout</h2>

            <form onSubmit={handleSubmit}>
                {/* Workout Details*/}

                <div>
                    <label htmlFor="workoutName">Workout Name</label>

                    <input
                        id="workoutName"
                        type="text"
                        value={workoutName}
                        onChange={(e) => setWorkoutName(e.target.value)}
                        placeholder="e.g. Push Day"
                        maxLength={100}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="workoutDate">Workout Date</label>

                    <input
                        id="workoutDate"
                        type="date"
                        value={workoutDate}
                        onChange={(e) => setWorkoutDate(e.target.value)}
                        required
                    />
                </div>

                <hr/>

                <h3>Exercises and Sets</h3>

                {/*Individual sets will be rendered here */}
                {sets.map((set, index) => (
                    <div key={set.id}>
                        <h4>Set {index + 1}</h4>

                        <div>
                            <label htmlFor={'exercise-${set.id}'}>Exercise</label>
                            <select
                                id={`exercise-${set.id}`}
                                value={set.exerciseId}
                                onChange={e => handleExerciseChange(set.id, e.target.value)}
                                required
                            >
                                <option value="">Select an exercise</option>

                                {exercises.map(exercise => (
                                    <option key={exercise.id} value={exercise.id}>
                                        {exercise.name}
                                    </option>
                                ))}

                                <option value="new">+ Add New Exercise</option>
                            </select>
                        </div>

                        {/*Weight*/}
                        <div>
                            <label htmlFor={`weight-${set.id}`}>Weight</label>

                            <input
                                id={`weight-${set.id}`}
                                type="number"
                                min="0.01"
                                max="1000"
                                step="0.01"
                                value={set.weight}
                                onChange={e => updateSet(set.id, {weight: e.target.value})}
                                placeholder="Weight"
                                required
                            />
                        </div>

                        {/*unit selector*/}
                        <div>
                            <label htmlFor={`unit-${set.id}`}>Unit</label>

                            <select 
                                id={`unit-${set.id}`}
                                value={set.unit}
                                onChange={e => updateSet(set.id, {unit: e.target.value as WeightUnit})}
                                required
                            >
                                <option value="">Select a unit</option>
                                <option value="Kilograms">Kilograms (kg)</option>
                                <option value="Pounds">Pounds (lb)</option>
                            </select>
                        </div>

                        {/*Reps*/}
                        <div>
                            <label htmlFor={`reps-${set.id}`}>Reps</label>

                            <input
                                id={`reps-${set.id}`}
                                type="number"
                                min="1"
                                max="100"
                                step="1"
                                value={set.reps}
                                onChange={e => updateSet(set.id, {reps: e.target.value})}
                                required
                            />
                        </div>

                        {/*RPE*/}
                        <div>
                            <label htmlFor={`rpe-${set.id}`}>RPE</label>

                            <input
                                id={`rpe-${set.id}`}
                                type="number"
                                min="1"
                                max="10"
                                step="0.5"
                                value={set.rpe}
                                onChange={e => updateSet(set.id, {rpe: e.target.value})}
                                placeholder="Enter RPE e.g. 8"
                            />
                        </div>

                        <button type="button" onClick={() => removeSet(set.id)}>
                            Remove Set
                        </button>

                        <hr />
                    </div>

                ))}

                <button type="button" onClick={addSet}>
                    + Add Set
                </button>

                {/*New Exercise Form*/}
                {showNewExercise && (
                    <div>
                        <h3>Add New Exercise</h3>

                        <div>
                            <label htmlFor="newExerciseName">Exercise Name</label>

                            <input
                                id="newExerciseName"
                                type="text"
                                value={newExerciseName}
                                onChange={e => setNewExerciseName(e.target.value)}
                                placeholder="Enter exercise name e.g. Bench Press"
                                maxLength={100}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="newMuslceGroup">Muscle Group</label>
                            <input
                                id="newMuslceGroup"
                                type="text"
                                value={newMuscleGroup}
                                onChange={e => setNewMuscleGroup(e.target.value)}
                                placeholder="Enter muscle group e.g. Chest"
                                maxLength={100}
                                required
                            />
                        </div>

                        {exerciseError && (<p>{exerciseError}</p>)}

                        <button type="button" onClick={handleCreateExercise} disabled={exerciseLoading}>
                            {exerciseLoading ? "Creating..." : "Save Exercise"}
                        </button>
                        
                        <button type="button" onClick={() =>{setShowNewExercise(false); setActiveSetId(null);}}>
                            Cancel
                        </button>
                    </div>
                )}

                <hr />

                {/*Messages*/}
                {error && (<p>{error}</p>)}
                {success && (<p>{success}</p>)}

                {/*Submit Button*/}
                <button type="submit" disabled={loading || showNewExercise}>
                    {loading ? "Saving Workout..." : "Save Workout"}
                </button>

            </form>
        </div>
    )
}

export default AddWorkoutForm;