using GymTracker.Api.Data;
using GymTracker.Api.DTOs;
using GymTracker.Api.enums;
using GymTracker.Api.model;
using Microsoft.EntityFrameworkCore;

namespace GymTracker.Api.Services;

public class StatisticsService : IStatisticsService
{
    private readonly GymTrackerDbContext _context;
    private readonly WeightConverterService _weightConverterService;

    public StatisticsService(GymTrackerDbContext context, WeightConverterService weightConverterService)
    {
        _context = context;
        _weightConverterService = weightConverterService;
    }

    private static decimal EstimatedOneRepMax(decimal weightKg, int reps) => reps <= 1 ? weightKg : weightKg * (1 + reps / 30m);

    public async Task<StatisticsResponseDto> GetStatisticsAsync()
    {
        // Count workouts
        var totalWorkouts = await _context.Workouts.CountAsync();

        // Calculate training volume
        var totalVolume = await _context.WorkoutSets
            .AsNoTracking()
            .SumAsync(s => (s.Unit == WeightUnit.Pounds ? s.Weight * 0.45359237m : s.Weight) * s.Reps);

        var personalRecords = await _context.WorkoutSets
            .AsNoTracking()
            .GroupBy(s => s.ExerciseID)
            .Select(group => group
                .Select(s => new
                {
                    s.ID,
                    s.ExerciseID,
                    ExerciseName = s.Exercise!.Name,
                    s.Weight,
                    s.Unit,
                    s.Reps,

                    WeightInKg = s.Unit == WeightUnit.Pounds ? s.Weight * 0.45359237m : s.Weight
                })
                .OrderByDescending(s => s.Reps <= 1 ? s.WeightInKg : s.WeightInKg * (1M + s.Reps / 30m))
                .ThenByDescending(s => s.ID)
                .Select(s => new PersonalRecordDto
                {
                    ExerciseId = s.ExerciseID,
                    ExerciseName = s.ExerciseName,
                    Weight = s.Weight,
                    Unit = s.Unit,
                    Reps = s.Reps,

                    EstimatedOneRepMax = Math.Round(s.Reps <= 1 ? s.WeightInKg : s.WeightInKg * (1M + s.Reps / 30m), 2)
                })
                .First())
            .ToListAsync();

        return new StatisticsResponseDto
        {
            TotalWorkouts = totalWorkouts,
            TotalVolume = Math.Round(totalVolume, 2),
            PersonalRecords = personalRecords
                .OrderByDescending(r => r.EstimatedOneRepMax)
                .ThenBy(r => r.ExerciseName)
                .ToList()
        };
    }

    public async Task<ExerciseStatisticsDto?> GetExerciseStatisticsAsync(int exerciseId)
    {
        var exercise = await _context.Exercises.FirstOrDefaultAsync(e => e.ID == exerciseId);

        if(exercise == null)
        {
            return null;
        }

        var sets = await _context.WorkoutSets
            .Include(s => s.Workout)
            .Where(s => s.ExerciseID == exerciseId)
            .ToListAsync();

        if(sets.Count == 0)
        {
            return new ExerciseStatisticsDto
            {
                ExerciseId = exercise.ID,
                ExerciseName = exercise.Name,
            };
        }

        var setsWithKg = sets.Select(s => new { Set = s, WeightInKg = _weightConverterService.ToKilos(s.Weight, s.Unit)}).ToList();

        var bestSet = setsWithKg.OrderByDescending(x => EstimatedOneRepMax(x.WeightInKg, x.Set.Reps)).First();

        var bestEstimatedOneRepMax = EstimatedOneRepMax(bestSet.WeightInKg, bestSet.Set.Reps);

        var totalVolume = Math.Round(setsWithKg.Sum(x => x.WeightInKg * x.Set.Reps), 2);

        var progress = setsWithKg
            .GroupBy(x => x.Set.Workout!.Date.Date)
            .Select(group =>
            {
                var bestDailySet = group.OrderByDescending(x => EstimatedOneRepMax(x.WeightInKg, x.Set.Reps)).First();

                var estimatedOneRepMax = EstimatedOneRepMax(bestDailySet.WeightInKg, bestDailySet.Set.Reps);

                return new ExerciseProgressDto
                {
                    Date = group.Key,
                    EstimatedOneRepMax = Math.Round(estimatedOneRepMax, 2)
                };
            }).OrderBy(x => x.Date).ToList();

            return new ExerciseStatisticsDto
            {
                ExerciseId = exercise.ID,
                ExerciseName = exercise.Name,
                BestWeight = bestSet.Set.Weight,
                BestWeightUnit = bestSet.Set.Unit,
                BestWeightReps = bestSet.Set.Reps,
                BestEstimatedOneRepMax = Math.Round(bestEstimatedOneRepMax, 2),
                TotalVolume = totalVolume,
                Progress = progress
            };
    }
}