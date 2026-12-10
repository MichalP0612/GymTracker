const  API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5163/api";

export interface Exercise
{
    id: number;
    name: string;
    muscleGroup: string;
}

export async function getExercises(): Promise<Exercise[]>
{
    const response = await fetch(`${API_URL}/exercises`);

    if(!response.ok)
    {
        throw new Error("Failed to fetch exercises");
    }

    return response.json();
}

export interface PersonalRecord
{
    exerciseId: number;
    exerciseName: string;
    weight: number;
    unit: WeightUnit;
    reps: number;
    estimatedOneRepMax: number;
}

export interface Statistics
{
    totalWorkouts: number;
    totalVolume: number;
    personalRecords: PersonalRecord[];
}

export async function getStatistics(): Promise<Statistics>
{
    const response = await fetch(`${API_URL}/statistics`);

    if (!response.ok)
        {
            throw new Error("Failed to fetch statistics");
        }

        return response.json();
}

export interface ExerciseProgress 
{
    date: string;
    estimatedOneRepMax: number;
}

export interface ExerciseStatistics 
{
    exerciseId: number;
    exerciseName: string;
    bestWeight: number;
    bestWeightUnit: WeightUnit;
    bestWeightReps: number;
    bestEstimatedOneRepMax: number;
    totalVolume: number;
    progress: ExerciseProgress[];
}

export async function getExerciseStatistics(exerciseId: number): Promise<ExerciseStatistics> 
{
    const response = await fetch(`${API_URL}/statistics/exercises/${exerciseId}`);

    if (!response.ok)
        {
            throw new Error("Failed to fetch exercise statistics");
        }
    return response.json();

}

export type WeightUnit = "Kilograms" | "Pounds";

export interface CreateExerciseRequest
{
    name: string;
    muscleGroup: string;
}

export interface CreateWorkoutSetRequest
{
    exerciseId: number;
    weight: number;
    unit: WeightUnit;
    reps: number;
    rpe: number | null;
}

export interface CreateWorkoutRequest
{
    name: string;
    date: string;
    sets: CreateWorkoutSetRequest[];
}

export async function createExercise(exercise: CreateExerciseRequest): Promise<Exercise>
{
    const response = await fetch(`${API_URL}/exercises`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(exercise)
    });

    if (!response.ok)
    {
        const message = await response.text();
        throw new Error(message || "Failed to create exercise");
    }

    return response.json();
}

export async function createWorkout(workout: CreateWorkoutRequest): Promise<void>
{
    const response = await fetch(`${API_URL}/workout`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(workout)
    });

    if (!response.ok)
    {
        const message = await response.text();
        throw new Error(message || "Failed to create workout");
    }
}

export interface WorkoutSetResponse 
{
    id: number;
    exerciseId: number;
    exerciseName: string;
    weight: number;
    unit: WeightUnit;
    reps: number;
    rpe: number | null;
}

export interface WorkoutResponse  
{
    id: number;
    name: string;
    date: string;
    sets: WorkoutSetResponse[];
}

export async function getWorkouts(): Promise<WorkoutResponse[]> 
{
    const response = await fetch(`${API_URL}/workout`);

    if (!response.ok)
    {
        throw new Error("Failed to fetch workouts");
    }
    
    return response.json();
}