using Api.Abstractions;
using Api.Extensions;
using Application.Submissions.Commands.CreateSubmission;
using Application.Submissions.Queries;
using Application.Submissions.Queries.GetLeaderboard;
using Application.Submissions.Queries.GetSubmission;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SubmissionController(IMediator _mediator) : ControllerBase
    {
        [Authorize]
        [HttpPost("add-submission")]
        public async Task<IActionResult> AddSubmission(
    [FromBody] CreateSubmissionDto dto, CancellationToken ct)
        {
            var userId = User.GetUserId();
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var res = await _mediator.Send(new CreateSubmissionCommand(userId, dto), ct);
            return res.IsSuccess
                ? Accepted(new { Id = res.Value })
                : res.ToProblem();
        }

        [Authorize]
        [HttpGet("get-submission/{id}")]
        public async Task<IActionResult> GetSubmision(int id, CancellationToken ct)
        {
            var userId = User.GetUserId();
            var res = await _mediator.Send(new GetSubmissionQuery(id, userId!), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpGet("get-leaderboard")]
        public async Task<IActionResult> GetLeaderboard([FromQuery]LeaderBoardParams parms, CancellationToken ct)
        {
            
            var res = await _mediator.Send(new GetLeaderboardQuery(parms), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }

    }
}
