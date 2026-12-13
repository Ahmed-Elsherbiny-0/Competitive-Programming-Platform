using Application.Interfaces;
using Domain.Comman;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Submissions.Queries.GetLeaderboard
{
    public record GetLeaderboardQuery(LeaderBoardParams parms):IRequest<Result<List<LeaderboardDto>>>;
    public class GetLeaderboardQueryHandler(IApplicationDbContext _context) : IRequestHandler<GetLeaderboardQuery, Result<List<LeaderboardDto>>>
    {
        public async Task<Result<List<LeaderboardDto>>> Handle(GetLeaderboardQuery request, CancellationToken cancellationToken)
        {
            var rows= await _context.Database.SqlQuery<LeaderboardDto>($"EXEC dbo.GetLeaderboard {request.parms.PageIndex}, {request.parms.PageSize}").ToListAsync();
        
        return Result.Success(rows);
        }
    }
}
