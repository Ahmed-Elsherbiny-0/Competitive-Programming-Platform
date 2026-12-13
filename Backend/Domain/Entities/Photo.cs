using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public  class Photo
    {
        public int Id { get; set; }
       
        public string Url { get; set; }
        public string PublicId { get; set; }
        public ApplicationUser? ApplicationUser {  get; set; }
        public string? ApplicationUserId { get; set; }
        public Group? Group { get; set; }
        public int? GroupId { get; set; }
    }
}
