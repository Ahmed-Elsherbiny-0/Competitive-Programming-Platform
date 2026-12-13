using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Submissions.Queries.GetLeaderboard
{
    public class LeaderBoardParams
    {
        private const int MaxPageSize = 50;
        private int _pageSize = 5;

        public int PageIndex { get; set; } = 1;
        public int PageSize
        {
            get => _pageSize;
            set => _pageSize = value is < 1 ? 10 : Math.Min(value, MaxPageSize);
        }
    }
}
