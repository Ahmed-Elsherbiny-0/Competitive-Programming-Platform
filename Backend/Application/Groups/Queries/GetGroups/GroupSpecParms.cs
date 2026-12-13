using Application.Problems.Dtos;
using Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.GetGroups
{
    public class GroupSpecParms
    {
        private const int MaxPageSize = 50;
        private int _pageSize = 8;

        public int PageIndex { get; set; } = 1;
        public int PageSize
        {
            get => _pageSize;
            set => _pageSize = value is < 1 ? 10 : Math.Min(value, MaxPageSize);
        }

        public string? Search { get; set; }
     
    }
}
