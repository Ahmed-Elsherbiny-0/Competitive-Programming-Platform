using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Submissions.Queries.GetLeaderboard
{
    public  record LeaderboardDto(string Username,int ProblemSolved, int Experience);
}
