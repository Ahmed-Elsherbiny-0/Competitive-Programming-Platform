using Application.Tests.Dtos;
using Application.Topics.Dtos;
using Domain.Entities;
using Domain.Specifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Text;
using System.Threading.Tasks;

namespace Application.Topics.Specifications
{
    public  class TopicSpecification:BaseSpecifications<Topic,TopicResponseDto>
    {
        public TopicSpecification(TopicSpecParms parms ):base(x=>
        ((string.IsNullOrEmpty(parms.Search))||(x.Title.ToLower().Contains(parms.Search)))&& (parms.PlanId == null || x.PlanTopics.Any(pt => pt.PlanId == parms.PlanId)))
        
        {
            AddPagination(parms.PageSize, parms.PageSize * (parms.PageIndex - 1));

            AddInclude(x => x.Tests);
            AddThenInclude("Tests.Questions");
            AddThenInclude("Tests.Questions.Answers");
            AddSelect(x => new TopicResponseDto
            (
               x.Content,
                 x.Title,
                 x.Tests.Select(y => new TestDto(y.Id, x.Id, y.Title, y.Questions.
                                                            Select(z => new QuestionDto(z.Content, z.Answers.Select(a => new AnswerDto(a.Content,a.IsCorrect,a.Explanation))
                                                            .ToList())).ToList())).ToList(),x.TimeToRead,x.IsCompleted)
            );
        }
    }
}
