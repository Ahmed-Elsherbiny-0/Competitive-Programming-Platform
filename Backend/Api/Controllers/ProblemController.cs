using Api.Abstractions;
using Api.Extensions;
using Application.Problems;
using Application.Problems.Commands.CreateProblem;
using Application.Problems.Dtos;
using Application.Problems.Queries.GetProblemDetails;
using Application.Problems.Queries.GetProblemsQuery;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProblemController(IMediator _mediator) : ControllerBase
    {
        [HttpPost("add-problem")]
        public async Task<IActionResult> AddProblem([FromBody] CreateProblemDto dto, CancellationToken ct)
        {
            var res = await _mediator.Send(new CreateProblemCommand(dto), ct);
            return res.IsSuccess ? Created() : res.ToProblem();
        }
        //[Authorize]
        [HttpGet("get-problems")]
        public async Task<IActionResult> GetProblems([FromQuery] ProblemSpecParms parms, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetProblemsQuery(parms,User.GetUserId()), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpGet("get-problem/{problemId}")]
        public async Task<IActionResult> GetProblem([FromRoute] int problemId  , CancellationToken ct)
        {
            var res = await _mediator.Send(new GetProblemDetailsQuery(problemId,User.GetUserId()), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
    }
}
