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

namespace Application.Statistics.Queries.StatsCounter
{
    public  record StatsCounterQuery:IRequest<Result<StatsCounterDto>>;
    public class StatsCounterQueryHandler(IApplicationDbContext _context) : IRequestHandler<StatsCounterQuery, Result<StatsCounterDto>>
    {
        public async Task<Result<StatsCounterDto>> Handle(StatsCounterQuery request, CancellationToken cancellationToken)
        {
            var res=new StatsCounterDto(await _context.Users.Where(x=>x.EmailConfirmed).CountAsync(),await _context.Problems.CountAsync());
            return Result.Success(res); 
        }
    }
}

