import { useState } from "react";
import type { SubmitEvent } from "react";

import {
    createExercise,
    createWorkout,
    type Exercise,
    type WeightUnit
} from "../services/api";

import "./AddWorkoutForm.css";

interface AddWorkoutFormProps {
    exercises: Exercise[];
    onExerciseCreated: (exercise: Exercise) => void;
    onWorkoutCreated: () => void;
}

interface WorkoutSetForm {
    id: string;
    weight: string;
    unit: WeightUnit;
    reps: string;
    rpe: string;
}

interface ExerciseGroupForm {
    id: string;
    exerciseId: string;
    sets: WorkoutSetForm[];
}

const createEmptySet = (): WorkoutSetForm => ({
    id: crypto.randomUUID(),
    weight: "",
    unit: "Kilograms",
    reps: "",
    rpe: ""
});

const createEmptyExerciseGroup = (): ExerciseGroupForm => ({
    id: crypto.randomUUID(),
    exerciseId: "",
    sets: [createEmptySet()]
});

function AddWorkoutForm({
    exercises,
    onExerciseCreated,
    onWorkoutCreated
}: AddWorkoutFormProps) {

    const [workoutName, setWorkoutName] = useState("");

    const [workoutDate, setWorkoutDate] = useState(() => {
        const today = new Date();

        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    });

    const [exerciseGroups, setExerciseGroups] = useState<
        ExerciseGroupForm[]
    >([createEmptyExerciseGroup()]);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // New exercise state
    const [newExerciseGroupId, setNewExerciseGroupId] =
        useState<string | null>(null);

    const [newExerciseName, setNewExerciseName] = useState("");
    const [newMuscleGroup, setNewMuscleGroup] = useState("");

    const [exerciseLoading, setExerciseLoading] = useState(false);
    const [exerciseError, setExerciseError] = useState<string | null>(null);

    // Update an exercise group
    const updateExerciseGroup = (
        id: string,
        changes: Partial<ExerciseGroupForm>
    ) => {
        setExerciseGroups(current =>
            current.map(group =>
                group.id === id
                    ? { ...group, ...changes }
                    : group
            )
        );
    };

    // Update an individual set within an exercise
    const updateSet = (
        groupId: string,
        setId: string,
        changes: Partial<WorkoutSetForm>
    ) => {
        setExerciseGroups(current =>
            current.map(group =>
                group.id === groupId
                    ? {
                        ...group,
                        sets: group.sets.map(set =>
                            set.id === setId
                                ? { ...set, ...changes }
                                : set
                        )
                    }
                    : group
            )
        );
    };

    // Add an exercise group
    const addExercise = () => {
        setExerciseGroups(current => [
            ...current,
            createEmptyExerciseGroup()
        ]);
    };

    // Remove an exercise group
    const removeExercise = (id: string) => {
        setExerciseGroups(current =>
            current.filter(group => group.id !== id)
        );

        if (newExerciseGroupId === id) {
            setNewExerciseGroupId(null);
            setExerciseError(null);
        }
    };

    // Add a set to a particular exercise
    const addSet = (groupId: string) => {
        setExerciseGroups(current =>
            current.map(group =>
                group.id === groupId
                    ? {
                        ...group,
                        sets: [
                            ...group.sets,
                            {
                                ...createEmptySet(),
                                unit: group.sets[group.sets.length - 1]?.unit
                                    ?? "Kilograms"
                            }
                        ]
                    }
                    : group
            )
        );
    };

    // Remove a set from a particular exercise
    const removeSet = (groupId: string, setId: string) => {
        setExerciseGroups(current =>
            current.map(group =>
                group.id === groupId
                    ? {
                        ...group,
                        sets: group.sets.filter(
                            set => set.id !== setId
                        )
                    }
                    : group
            )
        );
    };

    // Handle exercise selection
    const handleExerciseChange = (
        groupId: string,
        value: string
    ) => {
        if (value === "new") {
            setNewExerciseGroupId(groupId);
            setNewExerciseName("");
            setNewMuscleGroup("");
            setExerciseError(null);
            return;
        }

        updateExerciseGroup(groupId, {
            exerciseId: value
        });
    };

    // Create a new exercise
    const handleCreateExercise = async () => {
        if (!newExerciseName.trim() || !newMuscleGroup.trim()) {
            setExerciseError(
                "Please enter an exercise name and muscle group."
            );
            return;
        }

        if (newExerciseGroupId === null) return;

        try {
            setExerciseLoading(true);
            setExerciseError(null);

            const newExercise = await createExercise({
                name: newExerciseName.trim(),
                muscleGroup: newMuscleGroup.trim()
            });

            onExerciseCreated(newExercise);

            updateExerciseGroup(newExerciseGroupId, {
                exerciseId: String(newExercise.id)
            });

            setNewExerciseGroupId(null);
            setNewExerciseName("");
            setNewMuscleGroup("");

        } catch (err) {
            setExerciseError(
                err instanceof Error
                    ? err.message
                    : "Failed to create exercise."
            );
        } finally {
            setExerciseLoading(false);
        }
    };

    // Submit workout
    const handleSubmit = async (
        event: SubmitEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError(null);
        setSuccess(null);

        if (exerciseGroups.length === 0) {
            setError("Please add at least one exercise.");
            return;
        }

        if (exerciseGroups.some(group => !group.exerciseId)) {
            setError("Please select an exercise for every group.");
            return;
        }

        if (exerciseGroups.some(group => group.sets.length === 0)) {
            setError("Every exercise must have at least one set.");
            return;
        }

        try {
            setLoading(true);

            // Flatten exercise groups into the format
            // expected by the existing .NET API.
            const workout = {
                name: workoutName.trim(),
                date: workoutDate,

                sets: exerciseGroups.flatMap(group =>
                    group.sets.map(set => ({
                        exerciseId: Number(group.exerciseId),
                        weight: Number(set.weight),
                        unit: set.unit,
                        reps: Number(set.reps),
                        rpe: set.rpe === ""
                            ? null
                            : Number(set.rpe)
                    }))
                )
            };

            await createWorkout(workout);

            setSuccess("Workout saved successfully!");

            setWorkoutName("");

            setExerciseGroups([
                createEmptyExerciseGroup()
            ]);

            onWorkoutCreated();

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to save workout."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-workout-container">

            <h2>Add Workout</h2>

            <form
                className="workout-form"
                onSubmit={handleSubmit}
            >

                {/* Workout details */}

                <div className="workout-details-grid">

                    <div className="form-field">
                        <label htmlFor="workoutName">
                            Workout Name
                        </label>

                        <input
                            className="form-control"
                            id="workoutName"
                            type="text"
                            value={workoutName}
                            onChange={e =>
                                setWorkoutName(e.target.value)
                            }
                            placeholder="e.g. Push Day"
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="workoutDate">
                            Workout Date
                        </label>

                        <input
                            className="form-control"
                            id="workoutDate"
                            type="date"
                            value={workoutDate}
                            onChange={e =>
                                setWorkoutDate(e.target.value)
                            }
                            required
                        />
                    </div>

                </div>

                {/* Exercise groups */}

                <div className="workout-sets-section">

                    <div className="exercise-section-heading">
                        <div>
                            <h3>Exercises</h3>
                            <p>
                                Select an exercise and record your sets.
                            </p>
                        </div>

                        <span className="exercise-count">
                            {exerciseGroups.length} exercises
                        </span>
                    </div>

                    {exerciseGroups.map((group, groupIndex) => {

                        const exercise = exercises.find(
                            e => e.id === Number(group.exerciseId)
                        );

                        return (

                            <div
                                className="exercise-group-card"
                                key={group.id}
                            >

                                {/* Exercise heading */}

                                <div className="exercise-group-header">

                                    <div className="exercise-group-title">
                                        <span className="exercise-number">
                                            {String(groupIndex + 1).padStart(2, "0")}
                                        </span>

                                        <div>
                                            <h4>
                                                {exercise?.name ?? "Select Exercise"}
                                            </h4>

                                            <span>
                                                {exercise?.muscleGroup
                                                    ?? "Choose an exercise below"}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        className="remove-exercise-button"
                                        onClick={() =>
                                            removeExercise(group.id)
                                        }
                                        disabled={
                                            exerciseGroups.length === 1 ||
                                            loading
                                        }
                                    >
                                        Remove Exercise
                                    </button>

                                </div>

                                {/* Exercise selector */}

                                <div className="form-field exercise-selector">
                                    <label htmlFor={`exercise-${group.id}`}>
                                        Exercise
                                    </label>

                                    <select
                                        className="form-control"
                                        id={`exercise-${group.id}`}
                                        value={group.exerciseId}
                                        onChange={e =>
                                            handleExerciseChange(
                                                group.id,
                                                e.target.value
                                            )
                                        }
                                        required
                                    >
                                        <option value="">
                                            Select an exercise
                                        </option>

                                        {exercises.map(e => (
                                            <option
                                                key={e.id}
                                                value={e.id}
                                            >
                                                {e.name}
                                            </option>
                                        ))}

                                        <option value="new">
                                            + Add New Exercise
                                        </option>
                                    </select>
                                </div>

                                {/* New exercise panel */}

                                {newExerciseGroupId === group.id && (

                                    <div className="new-exercise-panel">

                                        <h4>Add New Exercise</h4>

                                        <div className="new-exercise-fields">

                                            <div className="form-field">
                                                <label>
                                                    Exercise Name
                                                </label>

                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    value={newExerciseName}
                                                    onChange={e =>
                                                        setNewExerciseName(
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="e.g. Incline Dumbbell Press"
                                                    maxLength={100}
                                                />
                                            </div>

                                            <div className="form-field">
                                                <label>
                                                    Muscle Group
                                                </label>

                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    value={newMuscleGroup}
                                                    onChange={e =>
                                                        setNewMuscleGroup(
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="e.g. Chest"
                                                    maxLength={50}
                                                />
                                            </div>

                                        </div>

                                        {exerciseError && (
                                            <p className="error-message">
                                                {exerciseError}
                                            </p>
                                        )}

                                        <div className="new-exercise-actions">

                                            <button
                                                type="button"
                                                className="save-exercise-button"
                                                onClick={handleCreateExercise}
                                                disabled={exerciseLoading}
                                            >
                                                {exerciseLoading
                                                    ? "Creating..."
                                                    : "Save Exercise"}
                                            </button>

                                            <button
                                                type="button"
                                                className="cancel-button"
                                                onClick={() => {
                                                    setNewExerciseGroupId(null);
                                                    setExerciseError(null);
                                                }}
                                            >
                                                Cancel
                                            </button>

                                        </div>

                                    </div>
                                )}

                                {/* Sets for this exercise */}

                                <div className="exercise-set-list">

                                    <div className="exercise-set-heading">
                                        <span>SET</span>
                                        <span>WEIGHT</span>
                                        <span>UNIT</span>
                                        <span>REPS</span>
                                        <span>RPE</span>
                                        <span></span>
                                    </div>

                                    {group.sets.map((set, setIndex) => (

                                        <div
                                            className="exercise-set-row"
                                            key={set.id}
                                        >

                                            <span className="set-index">
                                                {setIndex + 1}
                                            </span>

                                            <input
                                                className="form-control"
                                                type="number"
                                                min="0.01"
                                                max="1000"
                                                step="0.01"
                                                value={set.weight}
                                                onChange={e =>
                                                    updateSet(
                                                        group.id,
                                                        set.id,
                                                        { weight: e.target.value }
                                                    )
                                                }
                                                placeholder="Weight"
                                                aria-label={`Set ${setIndex + 1} weight`}
                                                required
                                            />

                                            <select
                                                className="form-control"
                                                value={set.unit}
                                                onChange={e =>
                                                    updateSet(
                                                        group.id,
                                                        set.id,
                                                        {
                                                            unit: e.target.value as WeightUnit
                                                        }
                                                    )
                                                }
                                                aria-label={`Set ${setIndex + 1} unit`}
                                            >
                                                <option value="Kilograms">kg</option>
                                                <option value="Pounds">lb</option>
                                            </select>

                                            <input
                                                className="form-control"
                                                type="number"
                                                min="1"
                                                max="100"
                                                step="1"
                                                value={set.reps}
                                                onChange={e =>
                                                    updateSet(
                                                        group.id,
                                                        set.id,
                                                        { reps: e.target.value }
                                                    )
                                                }
                                                placeholder="Reps"
                                                aria-label={`Set ${setIndex + 1} reps`}
                                                required
                                            />

                                            <input
                                                className="form-control"
                                                type="number"
                                                min="1"
                                                max="10"
                                                step="0.5"
                                                value={set.rpe}
                                                onChange={e =>
                                                    updateSet(
                                                        group.id,
                                                        set.id,
                                                        { rpe: e.target.value }
                                                    )
                                                }
                                                placeholder="Optional"
                                                aria-label={`Set ${setIndex + 1} RPE`}
                                            />

                                            <button
                                                type="button"
                                                className="remove-set-button"
                                                onClick={() =>
                                                    removeSet(group.id, set.id)
                                                }
                                                disabled={
                                                    group.sets.length === 1 ||
                                                    loading
                                                }
                                                aria-label="Remove set"
                                            >
                                                <span>×</span>
                                            </button>

                                        </div>

                                    ))}

                                </div>

                                {/* Add set */}

                                <button
                                    type="button"
                                    className="add-set-button"
                                    onClick={() => addSet(group.id)}
                                    disabled={loading}
                                >
                                    <span>+</span> Add Set
                                </button>

                            </div>
                        );
                    })}

                    {/* Add exercise */}

                    <button
                        type="button"
                        className="add-exercise-button"
                        onClick={addExercise}
                        disabled={loading || newExerciseGroupId !== null}
                    >
                        <span>+</span> Add Another Exercise
                    </button>

                </div>

                {/* Feedback */}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {success && (
                    <p className="success-message">{success}</p>
                )}

                {/* Save */}

                <button
                    type="submit"
                    className="save-workout-button"
                    disabled={loading || newExerciseGroupId !== null}
                >
                    {loading ? "Saving Workout..." : "Save Workout"}
                </button>

            </form>

        </div>
    );
}

export default AddWorkoutForm;