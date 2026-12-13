using Api.Abstractions;
using Application.Statistics.Queries.StatsCounter;
using Application.Submissions.Queries.GetLeaderboard;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StatisticsController(IMediator _mediator) : ControllerBase
    {
        [HttpGet("statistics-users-problems")]
        public async Task<IActionResult> GetUsersStatistics( CancellationToken ct)
        {
            var res = await _mediator.Send(new StatsCounterQuery(), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
    }
}
