using Application.Plans.Specifications;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using Domain.Specifications;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Plans.Commands.AssignNewPlanToUser
{
    public record AssignNewPlanToUserCommand(string UserId, int PlanId):IRequest<Result>;
    public class AssignNewPlanToUserCommandHandler(IGenericRepository<ApplicationUser>_userRepo): IRequestHandler<AssignNewPlanToUserCommand, Result>
    {
        public async Task<Result> Handle(AssignNewPlanToUserCommand request, CancellationToken cancellationToken)
        {

          var res= await  _userRepo.GetEntityWithspec(new GetUserSpec(request.UserId));
            res.PlanId=request.PlanId;
            _userRepo.UpdateItem(res);
            await _userRepo.SaveChangesAsync();
            return Result.Success();
        }
    }
}
