using Application.Interfaces;
using Domain.Comman;
using Domain.Entities;
using Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Topics.Queries
{
    public record GetTopicsNamesOnlyQuery(int planId) : IRequest<Result<List<string>>>;

    public class GetTopicsNamesOnlyQueryHandler(IApplicationDbContext _context) : IRequestHandler<GetTopicsNamesOnlyQuery, Result<List<string>>>
    {
  
        public async Task<Result<List<string>>> Handle(GetTopicsNamesOnlyQuery request, CancellationToken cancellationToken)
        {
            var topics = await _context.Topics.Where(x=>x.PlanTopics.Any(x=>x.PlanId==request.planId)).Select(x=>x.Title).ToListAsync() ;
            return Result.Success(topics);
        }
    }
}
