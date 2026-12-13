using Application.Comman.Errors;
using Application.Groups.Specifications;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Commands.AddProblemsToGroup
{
    public record AddProblemsToGroupCommand(AddProblemsToGroupDto Dto, string userId) : IRequest<Result>;
    public class AddProblemsToGroupCommandHandler(IGenericRepository<Group> _groupRepo, IGenericRepository<Problem> _problemRepo) : IRequestHandler<AddProblemsToGroupCommand, Result>
    {
        public async Task<Result> Handle(AddProblemsToGroupCommand command, CancellationToken cancellationToken)
        {
            var request = command.Dto;
            var group = await _groupRepo.GetEntityWithspec(new GetGroupByIdSpec(request.GroupId));
            if (group is null)
                return Result.Failure(GroupErrors.NotFound);
            var ids = request.ProblemIds.Distinct().ToList();
            var problems = await _problemRepo.ListAsync(new ProblemsInGroupSpec(request.ProblemIds));
            if (problems.Count != ids.Count)
                return Result.Failure(GroupErrors.NotFound);

            if (!group.Members.Any(x => x.ApplicationUserId == command.userId && x.Role == GroupMemberRole.Admin))
            {
                return Result.Failure(GroupErrors.MemberAlreadyInGroup);
            }
            var existingIds = group.Problems.Select(p => p.Id).ToHashSet();

            foreach (var problem in problems.Where(p => !existingIds.Contains(p.Id)))
                group.Problems.Add(problem);
            _groupRepo.UpdateItem(group);
            await _groupRepo.SaveChangesAsync();
            return Result.Success();
        }
    }

}
