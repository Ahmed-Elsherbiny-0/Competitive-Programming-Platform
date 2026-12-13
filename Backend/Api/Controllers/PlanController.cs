using Api.Abstractions;
using Api.Extensions;
using Application.Plans.Commands.AssignNewPlanToUser;
using Application.Plans.Commands.CreatePlan;
using Application.Plans.Dtos;
using Application.Plans.Queries.GetAllPlans;
using Application.Plans.Queries.GetPlanTopicsProblems;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PlanController (IMediator _mediator): ControllerBase
    {
        [HttpPost("add-plan")]
        public async Task<IActionResult> AddPlan([FromBody] CreatePlanDto dto, CancellationToken ct)
        {
            var res = await _mediator.Send(new CreatePlanCommand(dto), ct);
            return res.IsSuccess ? Created() : res.ToProblem();
        }

        [HttpGet("get-plan/{id}")]
        public async Task<IActionResult> GetPlan([FromRoute] int  id, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetPlanDetailsQuery(id,User.GetUserId()), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpGet("get-all-plans")]
                public async Task<IActionResult> GetAllPlans(CancellationToken ct)
        {
            var res = await _mediator.Send(new GetAllPlansQuery(), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [Authorize]
        [HttpPut("assign-new-plan-to-user/{planId}")]
        public async Task<IActionResult> AssignNewPlanToUser([FromRoute] int planId, CancellationToken ct)
        {
            var res = await _mediator.Send(new AssignNewPlanToUserCommand( User.GetUserId(),planId), ct);
            return res.IsSuccess ? Ok() : res.ToProblem();
        }
    }
}
