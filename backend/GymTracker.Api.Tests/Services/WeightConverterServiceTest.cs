using GymTracker.Api.Services;
using GymTracker.Api.enums;

namespace GymTracker.Api.Tests.Services;

public class WeightConverterServiceTests
{
    private readonly WeightConverterService _service;

    public WeightConverterServiceTests()
    {
        _service = new WeightConverterService();
    }

    [Fact]
    public void ToKilos_WhenUnitIsKilos_ReturnOriginalWeight()
    {
        decimal weight = 100m;

        var result = _service.ToKilos(weight, WeightUnit.Kilograms);

        Assert.Equal(100m, result);
    }

    [Fact]
    public void ToKilos_WhenUnitIsPounds_ReturnsToKilos()
    {
        decimal weight = 100m;

        var result = _service.ToKilos(weight, WeightUnit.Pounds);

        Assert.Equal(45.359237m, result);
    }

    [Fact]
    public void ToKilos_WhenWeightIs225Pounds_ReturnCorrectConversion()
    {
        decimal weight = 225m;

        var result = _service.ToKilos(weight, WeightUnit.Pounds);
        Assert.Equal(102.05828325m, result);
    }

    [Fact]
    public void ToKilos_WhenUnitIsInvalid_ThrowsException()
    {
        decimal weight = 100m;

        Assert.Throws<ArgumentOutOfRangeException>(() => _service.ToKilos(weight, (WeightUnit)999));
    }
}