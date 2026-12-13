using Api.Abstractions;
using Api.Extensions;
using Application.Groups.Commands.AcceptJoinGroup;
using Application.Groups.Commands.AddMemberToGroup;
using Application.Groups.Commands.AddProblemsToGroup;
using Application.Groups.Commands.CreateGroup;
using Application.Groups.Commands.JoinGroup;
using Application.Groups.Commands.RejectJoinGroup;
using Application.Groups.Queries.GetGroupById;
using Application.Groups.Queries.GetGroupMembers;
using Application.Groups.Queries.GetGroupProblems;
using Application.Groups.Queries.GetGroups;
using Application.Groups.Queries.GetGroupSubmission;
using Application.Groups.Queries.GetMemberesRequests;
using Application.Groups.Queries.GetRequestedGroups;
using Application.Problems.Commands.CreateProblem;
using Application.Problems.Dtos;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class GroupController(IMediator _mediator) : ControllerBase
    {
        [HttpPost("create-group")]
        public async Task<IActionResult> CreateGroup([FromBody] CreateGroupDto dto, CancellationToken ct)
        {
            var res = await _mediator.Send(new CreateGroupCommand(dto, User.GetUserId()), ct);
            return res.IsSuccess ? Created() : res.ToProblem();
        }
        [HttpPost("add-member")]
        public async Task<IActionResult> AddMemberToGroup([FromBody] AddMemberToGroupDto dto, CancellationToken ct)
        {
            var res = await _mediator.Send(new AddMemberToGroupCommand(dto), ct);
            return res.IsSuccess ? Created() : res.ToProblem();
        }
        [AllowAnonymous]
        [HttpGet("get-groups")]
        public async Task<IActionResult> GetGroups([FromQuery] GroupSpecParms parms, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetGroupsQuery(parms, null), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [Authorize]
        [HttpGet("get-my-groups")]
        public async Task<IActionResult> GetMyGroups([FromQuery] GroupSpecParms parms, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetGroupsQuery(parms, User.GetUserId()), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }

        [HttpGet("get-group/{groupId}")]
        public async Task<IActionResult> GetGroup([FromRoute] int groupId, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetGroupByIdQuery(groupId), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpPost("add-porblems-to-group")]
        public async Task<IActionResult> AddProblemsToGroup([FromBody] AddProblemsToGroupDto dto, CancellationToken ct)
        {
            var res = await _mediator.Send(new AddProblemsToGroupCommand(dto, User.GetUserId()), ct);
            return res.IsSuccess ? Created() : res.ToProblem();

        }
        [HttpGet("get-group-submissions")]
        public async Task<IActionResult> GetGroupSubmission([FromQuery] GroupSpecParms parms, [FromQuery]int  groupId , CancellationToken ct)
        {
            var res = await _mediator.Send(new GetGroupSubmissionQuery(parms, groupId), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpGet("get-members/{groupId}")]
        public async Task<IActionResult> GetGroupMembers([FromRoute] int groupId,[FromQuery] GroupSpecParms parms, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetGroupMembersQuery(parms, groupId), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpGet("get-group-problems/{groupId}")]
        public async Task<IActionResult> GetGroupProblems([FromRoute] int groupId, [FromQuery] GroupSpecParms parms, CancellationToken ct)
        {
            var res = await _mediator.Send(new GetGroupProblemsQuery(parms, groupId), ct);
            return res.IsSuccess ? Ok(res.Value) : res.ToProblem();
        }
        [HttpPost("join-group-request/{groupId}")]
        public async Task<IActionResult> JoinGroupRequest([FromRoute] int groupId, CancellationToken ct)
        {
            var res = await _mediator.Send(new JoinGroupCommand(groupId,User.GetUserId()), ct);
            return res.IsSuccess ? Created() : res.ToProblem();
        }
        [HttpDelete("{groupId}/requests/{memberId}")]
        public async Task<IActionResult> Reject(int groupId, string memberId)
        {
           
            var result = await _mediator.Send(new RejectJoinGroupCommand(groupId, memberId, User.GetUserId()));

            return result.IsSuccess ? NoContent() : BadRequest(result.Error);
        }

        [HttpPost("{groupId}/requests/{memberId}/approve")]
        public async Task<IActionResult> Approve(int groupId, string memberId)
        {
            var result = await _mediator.Send(new AcceptJoinGroupCommand(groupId, memberId));
            return result.IsSuccess ? NoContent() : BadRequest(result.Error);
        }

        [HttpGet("requested-groups")]
        public async Task<IActionResult> RequestedGroups()
        {

            var result = await _mediator.Send(new GetRequestedGroupsQuery( User.GetUserId()));

            return result.IsSuccess ? Ok(result.Value) :result.ToProblem();
        }

        [HttpGet("{groupId}/requests")]
        public async Task<IActionResult> MemberesRequests([FromRoute] int groupId)
        {

            var result = await _mediator.Send(new GetMemberesRequestsQuery(groupId));

            return result.IsSuccess ? Ok(result.Value) : result.ToProblem();
        }
    }
}