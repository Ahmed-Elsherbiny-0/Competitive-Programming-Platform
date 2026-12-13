using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public  class Group
    {
        public int Id { get; set; }
        public string Name { get; set; } = default!;
        public string? Description { get; set; }
        public Photo Photo { get; set; }
        public List<GroupMember> Members { get; set; } = [];
        public List<Problem> Problems { get; set; } = [];
        public List<Submission> Submissions { get; set; } = [];
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    }
}
