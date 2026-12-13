using Application.Problems.Dtos;
using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Problems
{
    public  class ProblemSpecParms
    {
        private const int MaxPageSize = 50;
        private int _pageSize = 10;

        public int PageIndex { get; set; } = 1;
        public int PageSize
        {
            get => _pageSize;
            set => _pageSize = value is < 1 ? 10 : Math.Min(value, MaxPageSize);
        }

        public string? Search { get; set; }
        public ProblemDifficulty? Difficulty { get; set; }
        public int? TopicId { get; set; }
         public ProblemUserStatus? Status { get; set; }  
    }
}
